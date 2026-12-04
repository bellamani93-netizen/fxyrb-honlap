import { useCallback, useEffect, useState } from 'react'
import { addDays, formatISODate, parseISODateLocal } from '../data/calendarData'
import type { Client } from '../data/initialClients'

// Párhuzamos kapacitás (2026.12.04., Marci kérésére) — az ügyfelek programja
// egy idővonalon: 10 hét aktív együttműködés (6 alkalom, kéthetente), utána
// 14 hét utánkövetés.
//
// A sávok számítása (Marci pontosítása szerint):
// - A sávok már az 1. konzultációtól "készen vannak": 1. alkalom + 10 hét
//   aktív, majd + 14 hét utánkövetés.
// - A sáv CSAK akkor hosszabbodik, ha egy (ténylegesen lefoglalt) alkalom az
//   előző alkalomhoz képest a szokásos 2 hétnél később van — a többlet
//   napokkal tolódik ki az aktív ÉS vele együtt az utánkövetős rész is.
//   Ha egy alkalom korábbra kerül, az NEM rövidíti a sávot.
// - Az utolsó módosítás a 6. (záró) alkalom: utána már csak a 14 hetes
//   utánkövetés következik.
// - Egy le nem foglalt, de "esedékes" alkalom önmagában nem tolja ki a sávot
//   (csak a tényleges foglalás).

export const ACTIVE_WEEKS = 10
export const FOLLOW_UP_WEEKS = 14
export const SESSION_COUNT = 6
const GAP_DAYS = 14
const DAY_MS = 24 * 60 * 60 * 1000

export type CapacityStatus = 'aktiv' | 'utankovetes' | 'lezart'

export type CapacitySession = {
  /** hányadik alkalom (1–6) */
  num: number
  date: Date
  /** true: megtörtént vagy lefoglalt időpont; false: a +2 hetes ritmusból vetített, még nincs foglalás */
  booked: boolean
}

export type CapacityRow = {
  client: Client
  start: Date
  activeEnd: Date
  followUpEnd: Date
  /** a 2 hetesnél hosszabb szünetek összege napokban (ennyivel tolódott ki a sáv) */
  delayDays: number
  sessions: CapacitySession[]
  status: CapacityStatus
}

function dayDiff(a: Date, b: Date) {
  return Math.round((b.getTime() - a.getTime()) / DAY_MS)
}

/**
 * Egy ügyfél sávja. `bookedDates`: a 2–6. alkalmak ismert (megtörtént vagy
 * lefoglalt) dátumai "yyyy-mm-dd" alakban — a hívó a naptárból
 * (getClientConsultations) és a demó-előzményekből gyűjti össze.
 */
export function computeCapacityRow(client: Client, bookedDates: string[], today: Date): CapacityRow | null {
  if (!client.startTime) return null
  const startISO = client.startTime.split('T')[0]
  const start = parseISODateLocal(startISO)
  // egyedi, időrendbe rendezett dátumok; az 1. alkalom mindig a kezdő időpont
  const later = [...new Set(bookedDates)].filter((d) => d > startISO).sort()
  const known = [start, ...later.map(parseISODateLocal)].slice(0, SESSION_COUNT)

  let delayDays = 0
  for (let i = 1; i < known.length; i++) {
    delayDays += Math.max(0, dayDiff(known[i - 1], known[i]) - GAP_DAYS)
  }

  const sessions: CapacitySession[] = known.map((date, i) => ({ num: i + 1, date, booked: true }))
  for (let n = known.length + 1; n <= SESSION_COUNT; n++) {
    sessions.push({ num: n, date: addDays(sessions[sessions.length - 1].date, GAP_DAYS), booked: false })
  }

  const activeEnd = addDays(start, ACTIVE_WEEKS * 7 + delayDays)
  const followUpEnd = addDays(activeEnd, FOLLOW_UP_WEEKS * 7)

  let status: CapacityStatus
  if (client.programPhase === 'archivalt' || today >= followUpEnd) status = 'lezart'
  else if (client.programPhase === 'utankovetes' || today >= activeEnd) status = 'utankovetes'
  else status = 'aktiv'

  return { client, start, activeEnd, followUpEnd, delayDays, sessions, status }
}

const STATUS_ORDER: Record<CapacityStatus, number> = { aktiv: 0, utankovetes: 1, lezart: 2 }

/** sorrend: aktívak, utánkövetettek, lezártak; csoporton belül a kezdés szerint */
export function sortCapacityRows(rows: CapacityRow[]): CapacityRow[] {
  return [...rows].sort((a, b) => {
    const s = STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
    if (s !== 0) return s
    return a.start.getTime() - b.start.getTime()
  })
}

/** Csak a befizetett és az adott GYT-hez rendelt ügyfelek kerülnek az idővonalra (Marci döntése: a még nem fizetettek sehol nem jelennek meg). */
export function capacityClientsFor(clients: Client[], gytId: string) {
  return clients.filter((c) => c.paid && c.assignedGytId === gytId && c.startTime)
}

export function formatShortDate(d: Date) {
  return formatISODate(d).replace(/-/g, '.') + '.'
}

// --- a SALES által beállított kapacitás (GYT-nként, párhuzamos aktív ügyfelek száma) ---
// Backend nincs: localStorage, fülek között szinkronban.

const CAPACITY_KEY = 'fyb-gyt-kapacitas'
export const DEFAULT_GYT_CAPACITY = 8
export const MAX_GYT_CAPACITY = 30
/** demó-kezdőértékek, hogy a betelt állapot is látsszon (Nagy Rékánál minden hely foglalt) */
const DEMO_START_CAPACITY: Record<string, number> = { nagyreka: 6 }

function loadCapacities(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CAPACITY_KEY)
    return raw ? (JSON.parse(raw) as Record<string, number>) : {}
  } catch {
    return {}
  }
}

export function useGytCapacities() {
  const [capacities, setCapacities] = useState<Record<string, number>>(loadCapacities)

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === CAPACITY_KEY) setCapacities(loadCapacities())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const capacityOf = useCallback(
    (gytId: string) => capacities[gytId] ?? DEMO_START_CAPACITY[gytId] ?? DEFAULT_GYT_CAPACITY,
    [capacities],
  )

  const setCapacity = useCallback((gytId: string, value: number) => {
    const v = Math.max(0, Math.min(MAX_GYT_CAPACITY, Math.round(value)))
    setCapacities((prev) => {
      const next = { ...prev, [gytId]: v }
      try {
        localStorage.setItem(CAPACITY_KEY, JSON.stringify(next))
      } catch {
        // memóriában tovább működik
      }
      return next
    })
  }, [])

  return { capacityOf, setCapacity }
}
