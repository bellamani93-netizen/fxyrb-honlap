import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { addDays } from '../data/calendarData'
import { formatShortDate, type CapacityRow } from '../lib/capacity'

// Párhuzamos kapacitás idővonal (2026.12.04., Marci kérésére) — ügyfelenként
// egy kétszakaszos sáv: aktív együttműködés (lime) + utánkövetés (türkiz); a
// lezárt ügyfelek sávja szürke. A sávon kis pöttyök jelölik a megtörtént
// vagy lefoglalt alkalmakat. Függőleges piros vonal: a mai nap.
//
// Marci 5. köre: a "ma" mindig a mező közepén; az alkalmak metrómegálló-
// szerű jelölők (fehér kör, sötét kerettel, a sávnál nagyobbak).
// Marci 4. köre: az idővonal a doboz szélességéhez igazodik (a napok
// szélessége ebből számolódik), így asztali nézetben nem kell vízszintesen
// görgetni — csak ha a doboz túl keskeny (mobil), akkor marad görgethető.
// A névre kattintva kis popup mutatja az együttműködés és az utánkövetés végét.
// Marci 3. köre: a heti függőleges rácsvonalak helyett havi vonalak, a "ma"
// címke feljebb, hogy ne érjen bele a hónap feliratába.
// Marci 2. köre: kevesebb látható adat, szorosabb sorok, és felül a
// legfrissebb (legkésőbb kezdett) ügyfelek.
//
// A doboz legalább 10 sort mutat; ha több az aktív ügyfél, annyit, hogy
// pontosan az aktívak férjenek bele. A többi sor a dobozon belül lefelé
// görgetve érhető el.

/** ennél sűrűbbre nem nyomjuk össze az idővonalat (px / nap) — alatta vízszintes görgetés */
const MIN_DAY_PX = 1.15
const ROW_H = 28
/** ennyi sort mindig mutat a doboz görgetés nélkül (ha van ennyi ügyfél) */
const MIN_VISIBLE_ROWS = 10
const HEAD_H = 42
const SCROLLBAR_ALLOWANCE = 14
/** ha egy hónap ennél keskenyebb (px), a januári címke csak az évszámot mutatja */
const NARROW_MONTH_PX = 64
const MONTH_ABBR = ['jan', 'febr', 'márc', 'ápr', 'máj', 'jún', 'júl', 'aug', 'szept', 'okt', 'nov', 'dec']
const DAY_MS = 24 * 60 * 60 * 1000
const POPOVER_EST_H = 72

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
  const popoverRef = useRef<HTMLDivElement>(null)
  const [availW, setAvailW] = useState(0)
  const anchorRef = useRef<HTMLElement | null>(null)
  const [popoverId, setPopoverId] = useState<string | null>(null)
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number } | null>(null)

  // a sorok tömbje minden renderben új, ezért a tartományt a tényleges
  // dátumokból képzett kulcshoz kötjük — így egy szülő-oldali újrarenderelés
  // (pl. a kapacitás átírása) nem görgeti vissza az idővonalat
  const minTime = Math.min(...rows.map((r) => r.start.getTime()))
  const maxTime = Math.max(...rows.map((r) => r.followUpEnd.getTime()))
  const todayTime = today.getTime()
  const range = useMemo(() => {
    const t0 = new Date(todayTime)
    t0.setHours(0, 0, 0, 0)
    // Marci 5. köre: a mai nap MINDIG az idővonal közepén áll — a tartomány
    // a mai naptól mindkét irányba ugyanannyi, a távolabbi sávvég + 1 hét
    // ráhagyás (legalább 4 hét); a sávok és a hónapok ehhez igazodnak
    let half = 28
    if (Number.isFinite(minTime)) half = Math.max(half, days(new Date(minTime), t0) + 7)
    if (Number.isFinite(maxTime)) half = Math.max(half, days(t0, new Date(maxTime)) + 7)
    return { start: addDays(t0, -half), totalDays: 2 * half, todayOffset: half }
  }, [minTime, maxTime, todayTime])

  // a rendelkezésre álló sávszélesség (a doboz − név-oszlop) követése
  const hasRows = rows.length > 0
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const measure = () => {
      const nameW = (el.querySelector('.cap-name-cell') as HTMLElement | null)?.offsetWidth ?? 0
      setAvailW(Math.max(0, el.clientWidth - nameW))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [hasRows])

  // ha elfér, kitölti a dobozt; ha nem, a minimális sűrűséggel görgethető marad
  const dayPx = availW > 0 ? Math.max(MIN_DAY_PX, (availW - 1) / range.totalDays) : MIN_DAY_PX
  const trackWidth = Math.floor(range.totalDays * dayPx)
  const todayLeft = range.todayOffset * dayPx

  const narrowMonths = 30 * dayPx < NARROW_MONTH_PX
  const months = useMemo(() => {
    const out: { left: number; label: string }[] = []
    const d = new Date(range.start.getFullYear(), range.start.getMonth() + 1, 1)
    const end = addDays(range.start, range.totalDays)
    const narrow = 30 * dayPx < NARROW_MONTH_PX
    while (d < end) {
      const label =
        d.getMonth() === 0 ? (narrow ? `${d.getFullYear()}` : `${d.getFullYear()}. ${MONTH_ABBR[0]}`) : MONTH_ABBR[d.getMonth()]
      out.push({ left: days(range.start, d) * dayPx, label })
      d.setMonth(d.getMonth() + 1)
    }
    return out
  }, [range, dayPx])

  // görgethető (keskeny, mobil) nézetben is a mai nap a látható idősáv közepén álljon
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollLeft = Math.max(0, todayLeft - availW / 2)
    // csak a tartomány vagy a doboz szélességének változásakor igazítunk
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range, availW])

  // a popup a név alatt (ha ott nincs hely, fölötte) áll, és görgetéskor követi a nevet
  const placePopover = useCallback(() => {
    const btn = anchorRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const h = popoverRef.current?.offsetHeight ?? POPOVER_EST_H
    const below = rect.bottom + 6
    const top = below + h > window.innerHeight - 8 ? rect.top - 6 - h : below
    setPopoverPos((prev) => (prev && prev.top === top && prev.left === rect.left ? prev : { top, left: Math.max(8, rect.left) }))
  }, [])

  useLayoutEffect(() => {
    if (popoverId) placePopover()
  }, [popoverId, placePopover])

  // bezárás: kattintás máshová vagy Esc; görgetés / átméretezés: újrapozicionálás
  useEffect(() => {
    if (!popoverId) return
    const close = () => setPopoverId(null)
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node
      if (popoverRef.current?.contains(t)) return
      if ((t as HTMLElement).closest?.('.cap-name-btn')) return // a gomb maga kapcsol
      close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', placePopover, true)
    window.addEventListener('resize', placePopover)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', placePopover, true)
      window.removeEventListener('resize', placePopover)
    }
  }, [popoverId, placePopover])

  if (rows.length === 0) {
    return <p className="mb-0" style={{ color: 'var(--color-text-muted)' }}>{emptyText}</p>
  }

  // a legfrissebbek vannak felül, ezért az aktívak jellemzően az első sorok;
  // Marci 8. köre: a doboz legalább 10 sort mutat görgetés nélkül; ha ennél
  // több az aktív ügyfél, akkor pontosan az utolsó aktív sorig (csak az
  // aktívak férnek bele). A 10 soros esetben alul fél sor jelzi, hogy van még.
  let lastActive = -1
  rows.forEach((r, i) => {
    if (r.status === 'aktiv') lastActive = i
  })
  const activeRows = lastActive + 1
  const visibleRows = Math.min(rows.length, Math.max(activeRows, MIN_VISIBLE_ROWS))
  const hasMore = rows.length > visibleRows
  const peek = hasMore && activeRows <= MIN_VISIBLE_ROWS ? ROW_H / 2 : 0
  const scrollsX = trackWidth > availW + 1
  const maxHeight = HEAD_H + visibleRows * ROW_H + peek + (scrollsX ? SCROLLBAR_ALLOWANCE : 2)

  function togglePopover(id: string, btn: HTMLElement) {
    if (popoverId === id) {
      setPopoverId(null)
      return
    }
    anchorRef.current = btn
    setPopoverId(id)
  }

  const openRow = popoverId ? rows.find((r) => r.client.id === popoverId) : undefined

  return (
    <div className="cap-timeline">
      <div ref={scrollRef} className="cap-scroll" style={{ maxHeight }} role="region" aria-label={ariaLabel} tabIndex={0}>
        <div className="cap-canvas" style={{ width: `calc(var(--cap-name-w) + ${trackWidth}px)` }}>
          <div className="cap-row cap-head" style={{ height: HEAD_H }}>
            <div className="cap-name-cell cap-corner" />
            <div className="cap-track cap-axis" style={{ width: trackWidth }}>
              {months.map((m) => (
                <span key={m.left} className={`cap-month ${narrowMonths ? 'cap-month--narrow' : ''}`} style={{ left: m.left }}>
                  {m.label}
                </span>
              ))}
              <span className="cap-today-label" style={{ left: todayLeft }}>
                ma
              </span>
            </div>
          </div>

          {rows.map((r) => {
            const left = days(range.start, r.start) * dayPx
            const activeW = days(r.start, r.activeEnd) * dayPx
            const followW = days(r.activeEnd, r.followUpEnd) * dayPx
            const isOpen = popoverId === r.client.id
            return (
              <div key={r.client.id} className={`cap-row cap-row--${r.status}`} style={{ height: ROW_H }}>
                <div className="cap-name-cell">
                  <button
                    type="button"
                    className={`cap-name cap-name-btn ${isOpen ? 'is-open' : ''}`}
                    aria-expanded={isOpen}
                    aria-haspopup="dialog"
                    onClick={(e) => togglePopover(r.client.id, e.currentTarget)}
                  >
                    {r.client.name}
                  </button>
                </div>
                <div className="cap-track" style={{ width: trackWidth }} title={tooltip(r)}>
                  {months.map((m) => (
                    <span key={m.left} className="cap-month-line" style={{ left: m.left }} aria-hidden="true" />
                  ))}
                  <div className="cap-bar cap-bar--active" style={{ left, width: activeW }} />
                  <div className="cap-bar cap-bar--follow" style={{ left: left + activeW, width: followW }} />
                  {r.sessions
                    .filter((s) => s.booked)
                    .map((s) => (
                      <span key={s.num} className="cap-session" style={{ left: days(range.start, s.date) * dayPx }} aria-hidden="true" />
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

      {popoverId &&
        openRow &&
        createPortal(
          <div
            ref={popoverRef}
            className="cap-popover"
            role="dialog"
            aria-label={`${openRow.client.name} — dátumok`}
            style={popoverPos ? { top: popoverPos.top, left: popoverPos.left } : { visibility: 'hidden' }}
          >
            <dl className="mb-0">
              <div>
                <dt>együttműködés vége</dt>
                <dd>{formatShortDate(openRow.activeEnd)}</dd>
              </div>
              <div>
                <dt>utánkövetés vége</dt>
                <dd>{formatShortDate(openRow.followUpEnd)}</dd>
              </div>
            </dl>
          </div>,
          document.body,
        )}
    </div>
  )
}
