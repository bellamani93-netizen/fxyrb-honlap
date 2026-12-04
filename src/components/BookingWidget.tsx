import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useBooking } from '../context/BookingContext'
import { BOOKED_CALL_PREFIX, useSalesData } from '../context/SalesDataContext'
import { formatISODate, parseISODateLocal, type SalesCall } from '../data/calendarData'
import {
  CALL_MINUTES,
  MONTH_NAMES_HU,
  WEEKDAY_SHORT,
  availableSlots,
  callStarts,
  callEnd,
  formatDayTitle,
  formatLongDate,
  weekdayIndex,
} from '../lib/booking'
import Icon from './Icon'

// Saját időpontfoglaló (2026.12.04., Marci kérésére) — a Calendly-beágyazás
// helyett, ugyanazzal a felépítéssel, saját színekkel:
//   1. lépés: bal oldalt a konzultáció adatai, középen a havi naptár (a
//      foglalható napok halvány körrel kiemelve), jobbra a kiválasztott nap
//      időpontjai; egy időpontra kattintva mellette megjelenik a "tovább".
//   2. lépés: adatok (név, e-mail, telefon — kötelező) + az előszűrő kérdések
//      (a SALES állítja be, legfeljebb 10), hozzájárulás, küldés.
//   3. lépés: visszaigazolás.
// A beküldött foglalás a SALES "hívásaim" listájába kerül "új" jelzéssel, a
// válaszokkal együtt (ugyanott, ahol eddig a Calendly-válaszok látszottak).
// Telefonon / keskeny dobozban a három oszlop egymás alá kerül.

type Step = 'idopont' | 'adatok' | 'kesz'

type FormState = {
  lastName: string
  firstName: string
  email: string
  phone: string
  answers: Record<string, string>
  consent: boolean
}

const EMPTY_FORM: FormState = { lastName: '', firstName: '', email: '', phone: '', answers: {}, consent: false }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ClockIcon() {
  return (
    <svg className="booking-meta-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7v5l3 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg className="booking-meta-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg className="booking-meta-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function ChevronIcon({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function monthStart(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

export default function BookingWidget() {
  const { settings } = useBooking()
  const { salesCalls, setSalesCalls } = useSalesData()
  const rootRef = useRef<HTMLDivElement>(null)
  const timesRef = useRef<HTMLDivElement>(null)

  // a "most" percenként frissül, hogy a legrövidebb foglalható idő élőben érvényesüljön
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60 * 1000)
    return () => window.clearInterval(t)
  }, [])

  const taken = useMemo(() => callStarts(salesCalls.map((c) => c.callTime)), [salesCalls])
  const slots = useMemo(() => availableSlots(settings, now, taken), [settings, now, taken])
  const slotsByDate = useMemo(() => new Map(slots.map((s) => [s.dateISO, s.times])), [slots])

  const [step, setStep] = useState<Step>('idopont')
  const firstMonth = monthStart(now)
  const lastMonth = monthStart(new Date(now.getFullYear(), now.getMonth(), now.getDate() + settings.horizonDays))
  const [month, setMonth] = useState<Date>(() => (slots[0] ? monthStart(parseISODateLocal(slots[0].dateISO)) : firstMonth))
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [pendingTime, setPendingTime] = useState<string | null>(null)
  const [chosen, setChosen] = useState<{ dateISO: string; time: string } | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState<string | null>(null)

  // ha egy beállítás-változás miatt a kiválasztott nap már nem foglalható, a kijelölés megszűnik
  useEffect(() => {
    if (selectedDate && !slotsByDate.has(selectedDate)) {
      setSelectedDate(null)
      setPendingTime(null)
    }
  }, [selectedDate, slotsByDate])

  // a látható kérdések: üres szövegű kérdés, és opció nélküli választós kérdés nem jelenik meg
  const questions = settings.questions
    .filter((q) => q.text.trim())
    .map((q) => ({ ...q, options: q.options.filter((o) => o.trim()) }))
    .filter((q) => q.type === 'szoveg' || q.options.length > 0)

  function scrollToTop() {
    const el = rootRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top
    if (top < 70 || top > window.innerHeight * 0.5) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function goToForm(dateISO: string, time: string) {
    setChosen({ dateISO, time })
    setNotice(null)
    setStep('adatok')
    scrollToTop()
  }

  function backToCalendar() {
    setStep('idopont')
    setErrors({})
    scrollToTop()
  }

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => {
      if (!e[key as string]) return e
      const next = { ...e }
      delete next[key as string]
      return next
    })
  }

  function setAnswer(id: string, value: string) {
    setForm((f) => ({ ...f, answers: { ...f.answers, [id]: value } }))
    setErrors((e) => {
      if (!e[id]) return e
      const next = { ...e }
      delete next[id]
      return next
    })
  }

  function validate(): Record<string, string> {
    const e: Record<string, string> = {}
    if (!form.lastName.trim()) e.lastName = 'kötelező mező'
    if (!form.firstName.trim()) e.firstName = 'kötelező mező'
    if (!form.email.trim()) e.email = 'kötelező mező'
    else if (!EMAIL_RE.test(form.email.trim())) e.email = 'adj meg egy érvényes e-mail címet'
    if (!form.phone.trim()) e.phone = 'kötelező mező'
    else if (form.phone.replace(/\D/g, '').length < 9) e.phone = 'adj meg egy érvényes telefonszámot'
    for (const q of questions) {
      if (q.required && !(form.answers[q.id] ?? '').trim()) e[q.id] = q.type === 'valasztos' ? 'válassz egy lehetőséget' : 'kötelező mező'
    }
    if (!form.consent) e.consent = 'a foglaláshoz szükséges a hozzájárulásod'
    return e
  }

  function handleSubmit(ev: FormEvent) {
    ev.preventDefault()
    if (!chosen) return
    const e = validate()
    setErrors(e)
    const firstKey = Object.keys(e)[0]
    if (firstKey) {
      document.getElementById(`booking-field-${firstKey}`)?.focus()
      return
    }
    // a küldés pillanatában újra ellenőrizzük, hogy az időpont még szabad-e
    const fresh = availableSlots(settings, new Date(), taken)
    const stillFree = fresh.find((d) => d.dateISO === chosen.dateISO)?.times.includes(chosen.time)
    if (!stillFree) {
      setNotice('Ez az időpont közben már nem foglalható. Kérlek, válassz egy másikat — a kitöltött adataidat megőriztük.')
      setSelectedDate(null)
      setPendingTime(null)
      setStep('idopont')
      scrollToTop()
      return
    }
    const call: SalesCall = {
      id: `${BOOKED_CALL_PREFIX}${Date.now().toString(36)}`,
      name: `${form.lastName.trim()} ${form.firstName.trim()}`,
      email: form.email.trim(),
      phone: form.phone.trim(),
      callTime: `${chosen.dateISO}T${chosen.time}`,
      status: 'var_gyt_re',
      answers: questions.map((q) => ({ question: q.text.trim(), answer: (form.answers[q.id] ?? '').trim() || '—' })),
      isNew: true,
    }
    setSalesCalls((prev) => [...prev, call])
    setStep('kesz')
    scrollToTop()
  }

  // --- naptár ---
  const canPrev = month > firstMonth
  const canNext = month < lastMonth
  const leading = weekdayIndex(month)
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const todayISO = formatISODate(now)
  const cells: (number | null)[] = [...Array(leading).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  const chosenDate = chosen ? parseISODateLocal(chosen.dateISO) : null
  const selectedTimes = selectedDate ? slotsByDate.get(selectedDate) ?? [] : []

  return (
    <div ref={rootRef} className={`booking-widget booking-widget--${step} ${selectedDate && step === 'idopont' ? 'has-times' : ''}`}>
      {/* bal oszlop: a konzultáció adatai */}
      <aside className="booking-info">
        {step === 'adatok' && (
          <button type="button" className="booking-back" onClick={backToCalendar} aria-label="vissza az időpontválasztáshoz">
            <ChevronIcon dir="left" />
          </button>
        )}
        <div className="booking-host">Bella Márton</div>
        <h3 className="booking-title">45 perces ingyenes gerincállapot konzultáció</h3>
        <ul className="booking-meta">
          <li>
            <ClockIcon />
            {CALL_MINUTES} perc
          </li>
          <li>
            <PhoneIcon />
            telefonhívás
          </li>
          {chosen && chosenDate && step !== 'idopont' && (
            <li className="booking-meta--chosen">
              <CalendarIcon />
              {chosen.time}–{callEnd(chosen.time)}, {formatLongDate(chosenDate)}
            </li>
          )}
        </ul>
        <p className="booking-desc mb-0">
          Válassz egy időpontot, majd töltsd ki a rövid űrlapot. Az itt megadott válaszaid teszik lehetővé, hogy
          felkészüljek a veled való beszélgetésre.
        </p>
      </aside>

      {/* 1. lépés: naptár + időpontok */}
      {step === 'idopont' && (
        <div className="booking-main">
          <h4 className="booking-step-title">válassz napot és időpontot</h4>
          {notice && (
            <div className="booking-notice" role="alert">
              {notice}
            </div>
          )}
          <div className="booking-pick">
            <div className="booking-calendar">
              <div className="booking-month">
                <button type="button" className="booking-month-btn" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} disabled={!canPrev} aria-label="előző hónap">
                  <ChevronIcon dir="left" />
                </button>
                <span className="booking-month-label" aria-live="polite">
                  {month.getFullYear()}. {MONTH_NAMES_HU[month.getMonth()]}
                </span>
                <button type="button" className="booking-month-btn" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} disabled={!canNext} aria-label="következő hónap">
                  <ChevronIcon dir="right" />
                </button>
              </div>
              <div className="booking-grid" role="grid" aria-label="válassz napot">
                {WEEKDAY_SHORT.map((w) => (
                  <span key={w} className="booking-weekday" aria-hidden="true">
                    {w}
                  </span>
                ))}
                {cells.map((day, i) => {
                  if (day === null) return <span key={`e${i}`} />
                  const date = new Date(month.getFullYear(), month.getMonth(), day)
                  const iso = formatISODate(date)
                  const times = slotsByDate.get(iso)
                  const isSelected = iso === selectedDate
                  return (
                    <button
                      key={iso}
                      type="button"
                      className={`booking-day ${times ? 'is-available' : ''} ${isSelected ? 'is-selected' : ''} ${iso === todayISO ? 'is-today' : ''}`}
                      disabled={!times}
                      aria-pressed={isSelected}
                      aria-label={`${formatDayTitle(date)} — ${times ? `${times.length} szabad időpont` : 'nincs szabad időpont'}`}
                      onClick={() => {
                        setSelectedDate(iso)
                        setPendingTime(null)
                        // keskeny nézetben az időpontok a naptár alá kerülnek — ha nem látszanak, odagörgetünk
                        window.setTimeout(() => {
                          const el = timesRef.current
                          if (el && el.getBoundingClientRect().top > window.innerHeight - 120) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
                        }, 50)
                      }}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
              {slots.length === 0 && <p className="small text-center mt-3 mb-0 booking-muted">jelenleg nincs szabad időpont — nézz vissza később!</p>}
            </div>

            {selectedDate && (
              <div className="booking-times" ref={timesRef}>
                <div className="booking-times-title">{formatDayTitle(parseISODateLocal(selectedDate))}</div>
                <div className="booking-times-list">
                  {selectedTimes.map((t) =>
                    pendingTime === t ? (
                      <div key={t} className="booking-time-split">
                        <span className="booking-time-picked">{t}</span>
                        <button type="button" className="booking-time-next" onClick={() => goToForm(selectedDate, t)}>
                          tovább
                        </button>
                      </div>
                    ) : (
                      <button key={t} type="button" className="booking-time" onClick={() => setPendingTime(t)}>
                        {t}
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. lépés: adatok + előszűrő kérdések */}
      {step === 'adatok' && (
        <form className="booking-main booking-form" onSubmit={handleSubmit} noValidate>
          <h4 className="booking-step-title">add meg az adataidat</h4>
          <div className="row g-3">
            <div className="col-sm-6">
              <label className="form-label" htmlFor="booking-field-lastName">vezetéknév *</label>
              <input id="booking-field-lastName" className={`form-control ${errors.lastName ? 'is-invalid' : ''}`} autoComplete="family-name" value={form.lastName} onChange={(e) => setField('lastName', e.target.value)} />
              {errors.lastName && <div className="invalid-feedback">{errors.lastName}</div>}
            </div>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="booking-field-firstName">keresztnév *</label>
              <input id="booking-field-firstName" className={`form-control ${errors.firstName ? 'is-invalid' : ''}`} autoComplete="given-name" value={form.firstName} onChange={(e) => setField('firstName', e.target.value)} />
              {errors.firstName && <div className="invalid-feedback">{errors.firstName}</div>}
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="booking-field-email">e-mail *</label>
              <input id="booking-field-email" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} autoComplete="email" value={form.email} onChange={(e) => setField('email', e.target.value)} />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="booking-field-phone">telefonszám *</label>
              <input id="booking-field-phone" type="tel" className={`form-control ${errors.phone ? 'is-invalid' : ''}`} autoComplete="tel" placeholder="+36 30 123 4567" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
              {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
            </div>

            {questions.map((q) => (
              <div className="col-12" key={q.id}>
                {q.type === 'szoveg' ? (
                  <>
                    <label className="form-label" htmlFor={`booking-field-${q.id}`}>
                      {q.text}
                      {q.required && ' *'}
                    </label>
                    <textarea
                      id={`booking-field-${q.id}`}
                      rows={2}
                      className={`form-control ${errors[q.id] ? 'is-invalid' : ''}`}
                      value={form.answers[q.id] ?? ''}
                      onChange={(e) => setAnswer(q.id, e.target.value)}
                    />
                  </>
                ) : (
                  <fieldset>
                    <legend className="form-label">
                      {q.text}
                      {q.required && ' *'}
                    </legend>
                    {q.options.map((o, oi) => (
                      <div className="form-check" key={oi}>
                        <input
                          id={oi === 0 ? `booking-field-${q.id}` : `booking-field-${q.id}-${oi}`}
                          className={`form-check-input ${errors[q.id] ? 'is-invalid' : ''}`}
                          type="radio"
                          name={`booking-${q.id}`}
                          checked={form.answers[q.id] === o}
                          onChange={() => setAnswer(q.id, o)}
                        />
                        <label className="form-check-label" htmlFor={oi === 0 ? `booking-field-${q.id}` : `booking-field-${q.id}-${oi}`}>
                          {o}
                        </label>
                      </div>
                    ))}
                  </fieldset>
                )}
                {errors[q.id] && <div className="invalid-feedback d-block">{errors[q.id]}</div>}
              </div>
            ))}

            <div className="col-12">
              <div className="form-check">
                <input id="booking-field-consent" className={`form-check-input ${errors.consent ? 'is-invalid' : ''}`} type="checkbox" checked={form.consent} onChange={(e) => setField('consent', e.target.checked)} />
                <label className="form-check-label small" htmlFor="booking-field-consent">
                  Hozzájárulok, hogy a panaszaimra vonatkozó (egészségügyi) válaszaimat a konzultáció elbírálásához és
                  lebonyolításához kezeljétek. Részletek: <Link to="/adatvedelem#4-8-idopontfoglalas-az-ingyenes-konzultaciora-calendly">Adatkezelési tájékoztató 4.8. pont</Link>. *
                </label>
              </div>
              {errors.consent && <div className="invalid-feedback d-block">{errors.consent}</div>}
            </div>
            <div className="col-12">
              <button type="submit" className="btn-fyb btn-fyb-primary">
                foglalás elküldése
              </button>
            </div>
          </div>
        </form>
      )}

      {/* 3. lépés: visszaigazolás */}
      {step === 'kesz' && chosen && chosenDate && (
        <div className="booking-main booking-done" role="status">
          <span className="booking-done-icon">
            <Icon src="/icons/ikon_pipa_vastag.svg" />
          </span>
          <h4 className="booking-step-title mb-2">megkaptuk a foglalásodat</h4>
          <p className="mb-2">
            <strong>
              {chosen.time}–{callEnd(chosen.time)}, {formatLongDate(chosenDate)}
            </strong>
          </p>
          <p className="booking-muted mb-0">
            A válaszaid alapján hamarosan e-mailben visszaigazoljuk a hívást a(z) {form.email.trim()} címre.
          </p>
        </div>
      )}
    </div>
  )
}
