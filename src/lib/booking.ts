import { addDays, formatISODate } from '../data/calendarData'

// Saját időpontfoglaló (2026.12.04., Marci kérésére) — a Calendly kiváltása.
// A SALES állítja be:
// - a heti ismétlődő szabad idősávokat (pl. kedd 14:20–17:20), amelyekből a
//   rendszer óránként nyit időpontot,
// - hány napra "lát előre" a naptár (folyamatosan nyílnak meg az újak),
// - a legrövidebb foglalható időt (pl. 12 óra: máról holnapra igen, két
//   órán belülre nem),
// - a kivételnapokat (szabadság),
// - legfeljebb 10 előszűrő kérdést (szabad szöveg vagy több opcióból egy).
// Backend nincs: a beállítások localStorage-ben, a beérkező foglalások a
// SALES "hívásaim" listájába (SalesDataContext) kerülnek "új" jelzéssel.

/** a konzultáció hossza percben */
export const CALL_MINUTES = 45
/** két egymást követő időpont kezdete közti lépés egy sávon belül (perc) */
export const SLOT_STEP_MINUTES = 60
export const MAX_QUESTIONS = 10
export const MAX_HORIZON_DAYS = 90
export const MAX_MIN_NOTICE_HOURS = 168

/** hétfő = 0 … vasárnap = 6 (a naptár is hétfővel kezdődik) */
export const WEEKDAY_NAMES = ['hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat', 'vasárnap']
export const WEEKDAY_SHORT = ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V']
export const MONTH_NAMES_HU = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december']

export type QuestionType = 'szoveg' | 'valasztos'

export type BookingQuestion = {
  id: string
  text: string
  type: QuestionType
  /** csak a választós kérdésnél */
  options: string[]
  required: boolean
}

export type WeeklyBand = {
  id: string
  /** hétfő = 0 … vasárnap = 6 */
  weekday: number
  /** "HH:MM" */
  start: string
  /** "HH:MM" */
  end: string
}

export type BookingSettings = {
  bands: WeeklyBand[]
  /** hány napra előre foglalható (a mai naptól számítva) */
  horizonDays: number
  /** legalább ennyi órával előre kell foglalni */
  minNoticeHours: number
  /** kivételnapok ("yyyy-mm-dd"), ezeken nincs szabad időpont */
  blockedDates: string[]
  questions: BookingQuestion[]
}

let idCounter = 0
export function newId(prefix: string) {
  idCounter += 1
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`
}

function q(id: string, text: string, required: boolean, options?: string[]): BookingQuestion {
  return { id, text, required, type: options ? 'valasztos' : 'szoveg', options: options ?? [] }
}

/** a jelenlegi (éles) Calendly-űrlap 9 kérdése, szó szerint */
export const DEFAULT_QUESTIONS: BookingQuestion[] = [
  q('q1', 'Mutasd be néhány mondatban a problémádat (Hol fáj, mióta, mit próbáltál eddig)', true),
  q('q2', 'Mennyire erős a fájdalmad, és mennyi ideig érzed naponta?', true),
  q('q3', 'Milyen állapotot szeretnél elérni?', true),
  q('q4', 'Mi az, ami visszatart attól, hogy elérd ezt a kitűzött célt? Mi a legnagyobb akadályod?', true),
  q('q5', 'Mi az a legfontosabb eredmény, amit a közös munkától vársz?', false, [
    'Műtét elkerülése',
    'Tudjak újra sportolni, fizikai munkát végezni',
    'Tudjam, mivel tudom elkerülni, hogy megint megfájduljon',
  ]),
  q('q6', 'Mikor tudod elkezdeni az együttműködést, ha elfogadásra kerül a jelentkezésed?', false),
  q('q7', 'Mi az, ami megkülönböztet téged a többi jelölttől, aki együtt szeretne dolgozni velünk?', false),
  q('q8', 'Miért döntöttél úgy, hogy leadod a jelentkezésed?', true),
  q('q9', 'Képes vagy invesztálni a gerinced fejlesztésébe?', true, ['egyértelműen igen', 'nem', 'nem tudom']),
]

export const DEFAULT_SETTINGS: BookingSettings = {
  // az éles Calendly mintájára délutáni sávok (14:20, 15:20, 16:20), plusz egy délelőtti
  bands: [
    { id: 'b-h', weekday: 0, start: '14:20', end: '17:20' },
    { id: 'b-k', weekday: 1, start: '14:20', end: '17:20' },
    { id: 'b-sze', weekday: 2, start: '14:20', end: '17:20' },
    { id: 'b-cs', weekday: 3, start: '09:00', end: '12:00' },
  ],
  horizonDays: 14,
  minNoticeHours: 12,
  blockedDates: [],
  questions: DEFAULT_QUESTIONS,
}

export function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

export function fromMinutes(min: number) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(min / 60))}:${pad(min % 60)}`
}

/** egy sávból nyíló időpontok kezdete ("HH:MM") — óránként, amíg a 45 perces hívás belefér */
export function bandSlotTimes(band: Pick<WeeklyBand, 'start' | 'end'>): string[] {
  const out: string[] = []
  const end = toMinutes(band.end)
  for (let t = toMinutes(band.start); t + CALL_MINUTES <= end; t += SLOT_STEP_MINUTES) out.push(fromMinutes(t))
  return out
}

/** hétfő = 0 … vasárnap = 6 */
export function weekdayIndex(d: Date) {
  return (d.getDay() + 6) % 7
}

export type DaySlots = { dateISO: string; times: string[] }

/** a már meglévő hívások kezdete (ms) — "yyyy-mm-ddTHH:MM" alakú időpontokból */
export function callStarts(callTimes: string[]): number[] {
  return callTimes
    .map((t) => {
      const [d, hm] = t.slice(0, 16).split('T')
      if (!d || !hm) return NaN
      const [y, mo, day] = d.split('-').map(Number)
      const [h, m] = hm.split(':').map(Number)
      return new Date(y, mo - 1, day, h, m || 0).getTime()
    })
    .filter((n) => Number.isFinite(n))
}

/**
 * A foglalható időpontok napokra bontva, a mai naptól `horizonDays` napig.
 * Kiesik: a kivételnap, a `minNoticeHours`-nál közelebbi időpont, és ami egy
 * már meglévő hívással (`takenStarts`, ms) átfedne (45 percen belül kezdődik).
 */
export function availableSlots(settings: BookingSettings, now: Date, takenStarts: number[]): DaySlots[] {
  const out: DaySlots[] = []
  const earliest = now.getTime() + settings.minNoticeHours * 60 * 60 * 1000
  const day0 = new Date(now)
  day0.setHours(0, 0, 0, 0)
  const blocked = new Set(settings.blockedDates)
  for (let i = 0; i <= settings.horizonDays; i++) {
    const date = addDays(day0, i)
    const dateISO = formatISODate(date)
    if (blocked.has(dateISO)) continue
    const wd = weekdayIndex(date)
    const times = new Set<string>()
    for (const band of settings.bands) {
      if (band.weekday !== wd) continue
      for (const t of bandSlotTimes(band)) {
        const [h, m] = t.split(':').map(Number)
        const at = new Date(date)
        at.setHours(h, m, 0, 0)
        if (at.getTime() < earliest) continue
        const ms = at.getTime()
        if (takenStarts.some((c) => Math.abs(c - ms) < CALL_MINUTES * 60 * 1000)) continue
        times.add(t)
      }
    }
    if (times.size > 0) out.push({ dateISO, times: [...times].sort() })
  }
  return out
}

/** pl. "2026. december 8., kedd" */
export function formatLongDate(d: Date) {
  return `${d.getFullYear()}. ${MONTH_NAMES_HU[d.getMonth()]} ${d.getDate()}., ${WEEKDAY_NAMES[weekdayIndex(d)]}`
}

/** pl. "kedd, december 8." */
export function formatDayTitle(d: Date) {
  return `${WEEKDAY_NAMES[weekdayIndex(d)]}, ${MONTH_NAMES_HU[d.getMonth()]} ${d.getDate()}.`
}

/** a hívás vége ("HH:MM") */
export function callEnd(start: string) {
  return fromMinutes(toMinutes(start) + CALL_MINUTES)
}
