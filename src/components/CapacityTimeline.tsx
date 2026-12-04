import { useLayoutEffect, useMemo, useRef } from 'react'
import { addDays, getMondayOf } from '../data/calendarData'
import { formatShortDate, type CapacityRow } from '../lib/capacity'

// Párhuzamos kapacitás idővonal (2026.12.04., Marci kérésére) — ügyfelenként
// egy kétszakaszos sáv: aktív rész (türkiz) + utánkövetés (lime); a lezárt
// ügyfelek sávja szürke. A sávon az 1–6. alkalom: teli karika = megtörtént
// vagy lefoglalt, üres karika = a 2 hetes ritmusból vetített. Függőleges
// piros vonal: a mai nap.
//
// A doboz magassága pontosan annyi, hogy az aktív ügyfelek görgetés nélkül
// elférjenek; az utánkövetettek és a lezártak a dobozon belül, lefelé
// görgetve érhetők el (ezt az alsó, félig látszó sor és egy halvány
// átmenet jelzi). Vízszintesen az idővonal görgethető, nyitáskor a mai
// nap köré áll.

const DAY_PX = 4 // 28 px / hét
const ROW_H = 44
const HEAD_H = 40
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

  const activeCount = rows.filter((r) => r.status === 'aktiv').length
  const hasMore = rows.length > activeCount
  // pontosan az aktívak férnek el; ha vannak további sorok, egy fél sor
  // "kikandikál", hogy látsszon: lefelé görgetve folytatódik a lista
  const visibleRows = Math.max(activeCount, Math.min(rows.length, 2))
  const maxHeight = HEAD_H + visibleRows * ROW_H + (hasMore && rows.length > visibleRows ? ROW_H / 2 : 0) + SCROLLBAR_ALLOWANCE
  const trackWidth = range.totalDays * DAY_PX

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

  const todayLeft = range.todayOffset * DAY_PX

  return (
    <div className="cap-timeline">
      <div
        ref={scrollRef}
        className={`cap-scroll ${hasMore ? 'cap-scroll--more' : ''}`}
        style={{ maxHeight }}
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
      >
        <div className="cap-canvas" style={{ width: `calc(var(--cap-name-w) + ${trackWidth}px)` }}>
          <div className="cap-row cap-head" style={{ height: HEAD_H }}>
            <div className="cap-name-cell cap-corner">ügyfél</div>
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

          {rows.map((r, i) => {
            const groupStart = i > 0 && rows[i - 1].status !== r.status
            const left = days(range.start, r.start) * DAY_PX
            const activeW = days(r.start, r.activeEnd) * DAY_PX
            const followW = days(r.activeEnd, r.followUpEnd) * DAY_PX
            const endText =
              r.status === 'aktiv'
                ? `aktív · ${formatShortDate(r.activeEnd)}-ig`
                : r.status === 'utankovetes'
                  ? `utánkövetés · ${formatShortDate(r.followUpEnd)}-ig`
                  : `lezárva · ${formatShortDate(r.followUpEnd)}`
            const title = [
              r.client.name,
              `1. alkalom: ${formatShortDate(r.start)}`,
              `aktív szakasz vége: ${formatShortDate(r.activeEnd)}`,
              `utánkövetés vége: ${formatShortDate(r.followUpEnd)}`,
              r.delayDays > 0 ? `csúszás: +${r.delayDays} nap` : null,
            ]
              .filter(Boolean)
              .join('\n')
            return (
              <div key={r.client.id} className={`cap-row cap-row--${r.status} ${groupStart ? 'cap-row--group-start' : ''}`} style={{ height: ROW_H }}>
                <div className="cap-name-cell" title={title}>
                  <span className="cap-name-line">
                    <span className="cap-name">{r.client.name}</span>
                    {r.delayDays > 0 && <span className="cap-delay">+{r.delayDays} nap</span>}
                  </span>
                  <span className="cap-sub">{endText}</span>
                </div>
                <div className="cap-track" style={{ width: trackWidth }}>
                  <div className="cap-bar cap-bar--active" style={{ left, width: activeW }} title={title} />
                  <div className="cap-bar cap-bar--follow" style={{ left: left + activeW, width: followW }} title={title} />
                  {r.sessions.map((s) => (
                    <span
                      key={s.num}
                      className={`cap-session ${s.booked ? 'cap-session--booked' : 'cap-session--planned'}`}
                      style={{ left: days(range.start, s.date) * DAY_PX }}
                      title={`${s.num}. alkalom: ${formatShortDate(s.date)}${s.booked ? '' : ' (tervezett, még nincs foglalás)'}`}
                      aria-hidden="true"
                    >
                      {s.num}
                    </span>
                  ))}
                  <span className="cap-today-line" style={{ left: todayLeft }} aria-hidden="true" />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <ul className="cap-legend" aria-label="jelmagyarázat">
        <li><span className="cap-legend-swatch cap-legend-swatch--active" />aktív (10 hét)</li>
        <li><span className="cap-legend-swatch cap-legend-swatch--follow" />utánkövetés (14 hét)</li>
        <li><span className="cap-legend-swatch cap-legend-swatch--closed" />lezárt</li>
        <li><span className="cap-legend-chip"><span className="cap-session cap-session--booked cap-session--legend">1</span></span>megtörtént / lefoglalt alkalom</li>
        <li><span className="cap-legend-chip"><span className="cap-session cap-session--planned cap-session--legend">2</span></span>tervezett alkalom (még nincs foglalás)</li>
        <li><span className="cap-legend-today" />ma</li>
      </ul>
    </div>
  )
}
