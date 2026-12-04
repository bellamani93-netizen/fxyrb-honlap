import { useLayoutEffect, useMemo, useRef } from 'react'
import { addDays, getMondayOf } from '../data/calendarData'
import { formatShortDate, type CapacityRow } from '../lib/capacity'

// Párhuzamos kapacitás idővonal (2026.12.04., Marci kérésére) — ügyfelenként
// egy kétszakaszos sáv: aktív együttműködés (lime) + utánkövetés (türkiz); a
// lezárt ügyfelek sávja szürke. A sávon kis pöttyök jelölik a megtörtént
// vagy lefoglalt alkalmakat. Függőleges piros vonal: a mai nap.
//
// Marci 3. köre: a heti függőleges rácsvonalak helyett havi vonalak, a "ma"
// címke feljebb, hogy ne érjen bele a hónap feliratába.
// Marci 2. köre (ugyanaznap): kevesebb látható adat (a név alatti dátumok,
// a csúszás-jelölés, az alkalom-számok és a vetített alkalmak eltűntek — a
// részletek a sávra/névre mutatva, buboréksúgóban láthatók), szorosabb
// sorok, és felül a legfrissebb (legkésőbb kezdett) ügyfelek.
//
// A doboz magassága pontosan annyi, hogy az aktív ügyfelek görgetés nélkül
// elférjenek; a többi sor a dobozon belül lefelé görgetve érhető el (ezt az
// alsó, félig látszó sor jelzi). Vízszintesen az idővonal görgethető,
// nyitáskor a mai nap köré áll.

const DAY_PX = 4 // 28 px / hét
const ROW_H = 28
const HEAD_H = 42
const SCROLLBAR_ALLOWANCE = 14
const MONTH_ABBR = ['jan', 'febr', 'márc', 'ápr', 'máj', 'jún', 'júl', 'aug', 'szept', 'okt', 'nov', 'dec']
const DAY_MS = 24 * 60 * 60 * 1000

function days(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS)
}

type Props = {
  rows: CapacityRow[]
  today: Date
  /** a tájékoztató szöveg, ha nincs egyetlen ügyfél sem */
  emptyText?: string
  ariaLabel: string
}

function tooltip(r: CapacityRow) {
  const status = r.status === 'aktiv' ? 'aktív' : r.status === 'utankovetes' ? 'utánkövetésben' : 'lezárva'
  return [
    `${r.client.name} (${status})`,
    `1. alkalom: ${formatShortDate(r.start)}`,
    `aktív szakasz vége: ${formatShortDate(r.activeEnd)}`,
    `utánkövetés vége: ${formatShortDate(r.followUpEnd)}`,
    r.delayDays > 0 ? `csúszás: +${r.delayDays} nap` : null,
  ]
    .filter(Boolean)
    .join('\n')
}

export default function CapacityTimeline({ rows, today, emptyText = 'még nincs ügyfél az idővonalon.', ariaLabel }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // a sorok tömbje minden renderben új, ezért a tartományt a tényleges
  // dátumokból képzett kulcshoz kötjük — így egy szülő-oldali újrarenderelés
  // (pl. a kapacitás átírása) nem görgeti vissza az idővonalat
  const minTime = Math.min(...rows.map((r) => r.start.getTime()))
  const maxTime = Math.max(...rows.map((r) => r.followUpEnd.getTime()))
  const todayTime = today.getTime()
  const range = useMemo(() => {
    const t0 = new Date(todayTime)
    t0.setHours(0, 0, 0, 0)
    let min = addDays(t0, -70)
    let max = addDays(t0, 7 * 26)
    if (Number.isFinite(minTime) && minTime < min.getTime()) min = new Date(minTime)
    if (Number.isFinite(maxTime) && maxTime > max.getTime()) max = new Date(maxTime)
    const start = addDays(getMondayOf(min), -7)
    const end = addDays(getMondayOf(max), 14)
    return { start, totalDays: days(start, end), todayOffset: days(start, t0) }
  }, [minTime, maxTime, todayTime])

  const months = useMemo(() => {
    const out: { left: number; label: string }[] = []
    const d = new Date(range.start.getFullYear(), range.start.getMonth() + 1, 1)
    const end = addDays(range.start, range.totalDays)
    while (d < end) {
      const label = d.getMonth() === 0 ? `${d.getFullYear()}. ${MONTH_ABBR[0]}` : MONTH_ABBR[d.getMonth()]
      out.push({ left: days(range.start, d) * DAY_PX, label })
      d.setMonth(d.getMonth() + 1)
    }
    return out
  }, [range])

  // nyitáskor a mai nap a látható idősáv első harmadánál álljon
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const nameW = (el.querySelector('.cap-name-cell') as HTMLElement | null)?.offsetWidth ?? 0
    const visibleTrack = el.clientWidth - nameW
    el.scrollLeft = Math.max(0, range.todayOffset * DAY_PX - visibleTrack * 0.3)
  }, [range])

  if (rows.length === 0) {
    return <p className="mb-0" style={{ color: 'var(--color-text-muted)' }}>{emptyText}</p>
  }

  // a legfrissebbek vannak felül, ezért az aktívak jellemzően az első sorok;
  // a doboz az utolsó aktív sorig mindent görgetés nélkül mutat (legalább 2 sort)
  let lastActive = -1
  rows.forEach((r, i) => {
    if (r.status === 'aktiv') lastActive = i
  })
  const visibleRows = Math.min(rows.length, Math.max(lastActive + 1, 2))
  const hasMore = rows.length > visibleRows
  const maxHeight = HEAD_H + visibleRows * ROW_H + (hasMore ? ROW_H / 2 : 0) + SCROLLBAR_ALLOWANCE
  const trackWidth = range.totalDays * DAY_PX
  const todayLeft = range.todayOffset * DAY_PX

  return (
    <div className="cap-timeline">
      <div ref={scrollRef} className="cap-scroll" style={{ maxHeight }} role="region" aria-label={ariaLabel} tabIndex={0}>
        <div className="cap-canvas" style={{ width: `calc(var(--cap-name-w) + ${trackWidth}px)` }}>
          <div className="cap-row cap-head" style={{ height: HEAD_H }}>
            <div className="cap-name-cell cap-corner" />
            <div className="cap-track cap-axis" style={{ width: trackWidth }}>
              {months.map((m) => (
                <span key={m.left} className="cap-month" style={{ left: m.left }}>
                  {m.label}
                </span>
              ))}
              <span className="cap-today-label" style={{ left: todayLeft }}>
                ma
              </span>
            </div>
          </div>

          {rows.map((r) => {
            const left = days(range.start, r.start) * DAY_PX
            const activeW = days(r.start, r.activeEnd) * DAY_PX
            const followW = days(r.activeEnd, r.followUpEnd) * DAY_PX
            const title = tooltip(r)
            return (
              <div key={r.client.id} className={`cap-row cap-row--${r.status}`} style={{ height: ROW_H }}>
                <div className="cap-name-cell" title={title}>
                  <span className="cap-name">{r.client.name}</span>
                </div>
                <div className="cap-track" style={{ width: trackWidth }} title={title}>
                  {months.map((m) => (
                    <span key={m.left} className="cap-month-line" style={{ left: m.left }} aria-hidden="true" />
                  ))}
                  <div className="cap-bar cap-bar--active" style={{ left, width: activeW }} />
                  <div className="cap-bar cap-bar--follow" style={{ left: left + activeW, width: followW }} />
                  {r.sessions
                    .filter((s) => s.booked)
                    .map((s) => (
                      <span key={s.num} className="cap-session" style={{ left: days(range.start, s.date) * DAY_PX }} aria-hidden="true" />
                    ))}
                  <span className="cap-today-line" style={{ left: todayLeft }} aria-hidden="true" />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <ul className="cap-legend" aria-label="jelmagyarázat">
        <li><span className="cap-legend-swatch cap-legend-swatch--active" />aktív</li>
        <li><span className="cap-legend-swatch cap-legend-swatch--follow" />utánkövetés</li>
        <li><span className="cap-legend-swatch cap-legend-swatch--closed" />lezárt</li>
        <li><span className="cap-legend-chip"><span className="cap-session cap-session--legend" /></span>alkalom</li>
        <li><span className="cap-legend-today" />ma</li>
      </ul>
    </div>
  )
}
