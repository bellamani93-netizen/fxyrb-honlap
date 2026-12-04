import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import { useBooking } from '../context/BookingContext'
import { useSalesData } from '../context/SalesDataContext'
import { formatISODate, parseISODateLocal } from '../data/calendarData'
import {
  CALL_MINUTES,
  MAX_HORIZON_DAYS,
  MAX_MIN_NOTICE_HOURS,
  MAX_QUESTIONS,
  WEEKDAY_NAMES,
  availableSlots,
  callStarts,
  bandSlotTimes,
  formatLongDate,
  newId,
  toMinutes,
  type BookingQuestion,
  type BookingSettings,
  type QuestionType,
} from '../lib/booking'

// SALES "időpontfoglaló" menüpont (2026.12.04., Marci kérésére) — a saját
// időpontfoglaló (ld. BookingWidget.tsx) beállításai két fülön:
//   - idősávok: előrelátás, legrövidebb foglalható idő, heti ismétlődő
//     szabad sávok, kivételnapok;
//   - kérdések: legfeljebb 10 előszűrő kérdés (szabad szöveg vagy több
//     opcióból egyet választós), kérdésenként kötelező-e, sorrend.
// Minden módosítás azonnal mentődik (localStorage), a nyilvános foglaló
// azonnal követi. A beérkező foglalások a "hívásaim" alá érkeznek.

type Tab = 'idosavok' | 'kerdesek'

function clampInt(v: string, min: number, max: number): number | null {
  if (v.trim() === '') return null
  const n = Math.round(Number(v))
  if (!Number.isFinite(n)) return null
  return Math.max(min, Math.min(max, n))
}

function TrashButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" className="plain-icon-btn" onClick={onClick} aria-label={label} title={label}>
      <Icon src="/icons/ikon_kuka.svg" style={{ width: '1.3rem', height: '1.3rem' }} />
    </button>
  )
}

function RemoveChipButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" className="booking-chip-remove" onClick={onClick} aria-label={label} title={label}>
      ×
    </button>
  )
}

// --- heti sávok: egy nap sora ---
function WeekdayRow({ weekday, settings, update }: { weekday: number; settings: BookingSettings; update: (fn: (s: BookingSettings) => BookingSettings) => void }) {
  const bands = settings.bands.filter((b) => b.weekday === weekday).sort((a, b) => a.start.localeCompare(b.start))
  const [adding, setAdding] = useState(false)
  const [start, setStart] = useState('14:00')
  const [end, setEnd] = useState('17:00')
  const [error, setError] = useState<string | null>(null)

  function add() {
    if (!start || !end) {
      setError('add meg a kezdést és a végét')
      return
    }
    if (toMinutes(end) - toMinutes(start) < CALL_MINUTES) {
      setError(`a sáv legalább ${CALL_MINUTES} perces legyen`)
      return
    }
    update((s) => ({ ...s, bands: [...s.bands, { id: newId('sav'), weekday, start, end }] }))
    setAdding(false)
    setError(null)
  }

  return (
    <div className="booking-weekday-row">
      <div className="booking-weekday-name">{WEEKDAY_NAMES[weekday]}</div>
      <div className="booking-weekday-bands">
        {bands.length === 0 && !adding && <span className="small booking-muted">nincs sáv</span>}
        {bands.map((b) => {
          const n = bandSlotTimes(b).length
          return (
            <span key={b.id} className="booking-chip">
              {b.start}–{b.end}
              <span className="booking-chip-sub">· {n} időpont</span>
              <RemoveChipButton label={`${WEEKDAY_NAMES[weekday]} ${b.start}–${b.end} sáv törlése`} onClick={() => update((s) => ({ ...s, bands: s.bands.filter((x) => x.id !== b.id) }))} />
            </span>
          )
        })}
        {adding ? (
          <div className="booking-band-editor">
            <input type="time" className="form-control form-control-sm" aria-label="sáv kezdete" value={start} step={300} onChange={(e) => setStart(e.target.value)} />
            <span aria-hidden="true">–</span>
            <input type="time" className="form-control form-control-sm" aria-label="sáv vége" value={end} step={300} onChange={(e) => setEnd(e.target.value)} />
            <button type="button" className="btn-fyb btn-fyb-primary btn-fyb-sm" onClick={add}>
              hozzáadás
            </button>
            <button
              type="button"
              className="btn-fyb btn-fyb-ghost btn-fyb-sm"
              onClick={() => {
                setAdding(false)
                setError(null)
              }}
            >
              mégse
            </button>
            {error && <div className="small w-100" style={{ color: 'var(--color-danger)' }}>{error}</div>}
          </div>
        ) : (
          <button type="button" className="btn-fyb btn-fyb-ghost btn-fyb-sm" onClick={() => setAdding(true)}>
            + sáv
          </button>
        )}
      </div>
    </div>
  )
}

// --- egy kérdés szerkesztője ---
function QuestionEditor({
  q,
  index,
  count,
  onChange,
  onMove,
  onRemove,
}: {
  q: BookingQuestion
  index: number
  count: number
  onChange: (next: BookingQuestion) => void
  onMove: (dir: -1 | 1) => void
  onRemove: () => void
}) {
  const textId = `q-text-${q.id}`
  const typeId = `q-type-${q.id}`
  return (
    <div className="card-fyb booking-q-card">
      <div className="booking-q-head">
        <span className="booking-q-num">{index + 1}.</span>
        <div className="d-flex align-items-center gap-1 ms-auto">
          <button type="button" className="plain-icon-btn booking-q-move" onClick={() => onMove(-1)} disabled={index === 0} aria-label="kérdés feljebb">
            ↑
          </button>
          <button type="button" className="plain-icon-btn booking-q-move" onClick={() => onMove(1)} disabled={index === count - 1} aria-label="kérdés lejjebb">
            ↓
          </button>
          <TrashButton label="kérdés törlése" onClick={onRemove} />
        </div>
      </div>
      <label className="form-label small fw-bold" htmlFor={textId}>
        kérdés
      </label>
      <textarea id={textId} className="form-control mb-3" rows={2} value={q.text} placeholder="a kérdés szövege" onChange={(e) => onChange({ ...q, text: e.target.value })} />
      <div className="d-flex flex-wrap align-items-center gap-3">
        <div className="d-flex align-items-center gap-2">
          <label className="small fw-bold mb-0" htmlFor={typeId}>
            típus
          </label>
          <select
            id={typeId}
            className="form-select form-select-sm booking-q-type"
            value={q.type}
            onChange={(e) => {
              const type = e.target.value as QuestionType
              onChange({ ...q, type, options: type === 'valasztos' && q.options.length === 0 ? ['', ''] : q.options })
            }}
          >
            <option value="szoveg">szabad szöveg</option>
            <option value="valasztos">választós (egy válasz)</option>
          </select>
        </div>
        <div className="form-check mb-0">
          <input id={`q-req-${q.id}`} type="checkbox" className="form-check-input" checked={q.required} onChange={(e) => onChange({ ...q, required: e.target.checked })} />
          <label className="form-check-label small" htmlFor={`q-req-${q.id}`}>
            kötelező
          </label>
        </div>
      </div>
      {!q.text.trim() && <div className="small mt-2" style={{ color: 'var(--color-danger)' }}>üres kérdés nem jelenik meg a foglalóban</div>}

      {q.type === 'valasztos' && (
        <div className="booking-q-options">
          <div className="small fw-bold mb-2">válaszlehetőségek</div>
          {q.options.map((o, oi) => (
            <div key={oi} className="d-flex align-items-center gap-2 mb-2">
              <span className="booking-q-radio" aria-hidden="true" />
              <input
                className="form-control form-control-sm"
                aria-label={`${oi + 1}. válaszlehetőség`}
                value={o}
                placeholder={`${oi + 1}. lehetőség`}
                onChange={(e) => onChange({ ...q, options: q.options.map((x, xi) => (xi === oi ? e.target.value : x)) })}
              />
              <TrashButton label={`${oi + 1}. válaszlehetőség törlése`} onClick={() => onChange({ ...q, options: q.options.filter((_, xi) => xi !== oi) })} />
            </div>
          ))}
          <button type="button" className="btn-fyb btn-fyb-ghost btn-fyb-sm" onClick={() => onChange({ ...q, options: [...q.options, ''] })}>
            + lehetőség
          </button>
          {q.options.filter((o) => o.trim()).length < 2 && <div className="small mt-2" style={{ color: 'var(--color-danger)' }}>legalább 2 kitöltött lehetőség kell</div>}
        </div>
      )}
    </div>
  )
}

export default function SalesIdopontfoglalo() {
  const { settings, updateSettings } = useBooking()
  const { salesCalls } = useSalesData()
  const [tab, setTab] = useState<Tab>('idosavok')
  const [blockDate, setBlockDate] = useState('')

  const now = useMemo(() => new Date(), [])
  const todayISO = formatISODate(now)
  const taken = useMemo(() => callStarts(salesCalls.map((c) => c.callTime)), [salesCalls])
  const freeCount = useMemo(() => availableSlots(settings, now, taken).reduce((n, d) => n + d.times.length, 0), [settings, now, taken])

  const upcomingBlocked = [...settings.blockedDates].filter((d) => d >= todayISO).sort()

  function updateQuestion(id: string, next: BookingQuestion) {
    updateSettings((s) => ({ ...s, questions: s.questions.map((q) => (q.id === id ? next : q)) }))
  }

  function moveQuestion(index: number, dir: -1 | 1) {
    updateSettings((s) => {
      const qs = [...s.questions]
      const j = index + dir
      if (j < 0 || j >= qs.length) return s
      ;[qs[index], qs[j]] = [qs[j], qs[index]]
      return { ...s, questions: qs }
    })
  }

  return (
    <section className="py-3 py-lg-5">
      <div className="container-fluid" style={{ maxWidth: 900 }}>
        <div className="mobile-sticky-header">
          <div className="app-page-header mb-3">
            <h1 className="app-page-title mb-0">időpontfoglaló</h1>
          </div>
          <div className="auth-tabs mb-3">
            <button type="button" className={`auth-tab ${tab === 'idosavok' ? 'active' : ''}`} onClick={() => setTab('idosavok')}>
              idősávok
            </button>
            <button type="button" className={`auth-tab ${tab === 'kerdesek' ? 'active' : ''}`} onClick={() => setTab('kerdesek')}>
              kérdések
            </button>
          </div>
        </div>

        <p className="small mb-3" style={{ color: 'var(--color-text-muted)' }}>
          a módosítások azonnal érvényesek a nyilvános{' '}
          <Link to="/idopontfoglalas">időpontfoglaló oldalon</Link>; a beérkező foglalások a „hívásaim” alá kerülnek, „új” jelzéssel.
        </p>

        {tab === 'idosavok' && (
          <>
            <div className="card-fyb mb-3">
              <h2 className="h6 mb-3">foglalási szabályok</h2>
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-bold" htmlFor="booking-horizon">
                    előrelátás
                  </label>
                  <div className="d-flex align-items-center gap-2">
                    <input
                      id="booking-horizon"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={MAX_HORIZON_DAYS}
                      className="form-control booking-num-input"
                      value={settings.horizonDays}
                      onChange={(e) => {
                        const v = clampInt(e.target.value, 1, MAX_HORIZON_DAYS)
                        if (v !== null) updateSettings((s) => ({ ...s, horizonDays: v }))
                      }}
                    />
                    <span>nap</span>
                  </div>
                  <div className="form-text">ennyi napra előre lehet foglalni; minden nap automatikusan megnyílik egy újabb nap.</div>
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-bold" htmlFor="booking-notice">
                    legrövidebb foglalható idő
                  </label>
                  <div className="d-flex align-items-center gap-2">
                    <input
                      id="booking-notice"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={MAX_MIN_NOTICE_HOURS}
                      className="form-control booking-num-input"
                      value={settings.minNoticeHours}
                      onChange={(e) => {
                        const v = clampInt(e.target.value, 0, MAX_MIN_NOTICE_HOURS)
                        if (v !== null) updateSettings((s) => ({ ...s, minNoticeHours: v }))
                      }}
                    />
                    <span>óra</span>
                  </div>
                  <div className="form-text">legalább ennyivel a hívás előtt lehet foglalni (pl. 12 óra: máról holnapra igen, két órán belülre nem).</div>
                </div>
              </div>
              <div className="booking-summary mt-3">
                most <strong>{freeCount}</strong> szabad időpont foglalható a következő {settings.horizonDays} napban.
              </div>
            </div>

            <div className="card-fyb mb-3">
              <h2 className="h6 mb-1">heti idősávok</h2>
              <p className="small mb-3" style={{ color: 'var(--color-text-muted)' }}>
                minden héten ismétlődnek. Egy sávon belül a kezdéstől óránként nyílik időpont ({CALL_MINUTES} perces hívás), amíg belefér a sávba.
              </p>
              {WEEKDAY_NAMES.map((_, wd) => (
                <WeekdayRow key={wd} weekday={wd} settings={settings} update={updateSettings} />
              ))}
            </div>

            <div className="card-fyb mb-3">
              <h2 className="h6 mb-1">kivételnapok</h2>
              <p className="small mb-3" style={{ color: 'var(--color-text-muted)' }}>
                pl. szabadság vagy ünnepnap — ezeken a napokon nem nyílik időpont.
              </p>
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <input type="date" className="form-control booking-date-input" aria-label="kivételnap dátuma" min={todayISO} value={blockDate} onChange={(e) => setBlockDate(e.target.value)} />
                <button
                  type="button"
                  className="btn-fyb btn-fyb-primary btn-fyb-sm"
                  disabled={!blockDate || blockDate < todayISO || settings.blockedDates.includes(blockDate)}
                  onClick={() => {
                    updateSettings((s) => ({ ...s, blockedDates: [...s.blockedDates, blockDate] }))
                    setBlockDate('')
                  }}
                >
                  hozzáadás
                </button>
              </div>
              {upcomingBlocked.length === 0 ? (
                <p className="small mb-0 booking-muted">nincs kivételnap.</p>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  {upcomingBlocked.map((d) => (
                    <span key={d} className="booking-chip">
                      {formatLongDate(parseISODateLocal(d))}
                      <RemoveChipButton label={`${d} kivételnap törlése`} onClick={() => updateSettings((s) => ({ ...s, blockedDates: s.blockedDates.filter((x) => x !== d) }))} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'kerdesek' && (
          <>
            <p className="small mb-3" style={{ color: 'var(--color-text-muted)' }}>
              legfeljebb {MAX_QUESTIONS} előszűrő kérdés. A név, az e-mail és a telefonszám mindig kötelező, ezeket nem kell itt felvenni.
            </p>
            {settings.questions.map((q, i) => (
              <QuestionEditor
                key={q.id}
                q={q}
                index={i}
                count={settings.questions.length}
                onChange={(next) => updateQuestion(q.id, next)}
                onMove={(dir) => moveQuestion(i, dir)}
                onRemove={() => {
                  if (window.confirm(`Biztosan törlöd a(z) ${i + 1}. kérdést?`)) updateSettings((s) => ({ ...s, questions: s.questions.filter((x) => x.id !== q.id) }))
                }}
              />
            ))}
            <div className="d-flex align-items-center gap-3 mt-3">
              <button
                type="button"
                className="btn-fyb btn-fyb-primary"
                disabled={settings.questions.length >= MAX_QUESTIONS}
                onClick={() => updateSettings((s) => ({ ...s, questions: [...s.questions, { id: newId('q'), text: '', type: 'szoveg', options: [], required: false }] }))}
              >
                + új kérdés
              </button>
              <span className="small booking-muted">
                {settings.questions.length}/{MAX_QUESTIONS} kérdés
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
