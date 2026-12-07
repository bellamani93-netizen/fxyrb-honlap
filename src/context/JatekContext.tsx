import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useChecklist } from './ChecklistContext'
import { LOGGED_IN_UF_ID } from '../data/initialClients'
import { useClients } from './ClientsContext'
import { suggestedSequence } from '../data/tornaSzintek'
import { PROGRAM_SZINTEK, szamolJatek, type JatekAllapot, type Jelveny } from '../lib/jatek'

// Játék (2026.12.04., Marci kérésére) — a bejelentkezett ÜF pontjai és
// jelvényei a checklistből számolva (ld. lib/jatek.ts), plusz:
// - az új jelvények ünneplési sora: ami a checklist mentése (vagy
//   szintlépés) után újonnan megszerzett, a képernyő közepén felugrik
//   (JelvenyUnneples.tsx), majd "berepül" az eredményeim menüpontba;
// - a még meg nem nézett jelvények száma (a menüpont lime pöttye), amíg az
//   ÜF meg nem nyitja a "jelvényeim" fület;
// - a verseny: önkéntes csatlakozás saját álnévvel (localStorage).
// A checklist-adatok a prototípusban munkamenet-szintűek (újratöltéskor a
// demó-adatsor tér vissza), ezért a "már látott" jelvények listája is az:
// betöltéskor a már megszerzett jelvények látottnak számítanak.

const VERSENY_KEY = 'fyb-jatek-verseny'

export type VersenyBeallitas = { resztvesz: boolean; alnev: string }

function loadVerseny(): VersenyBeallitas {
  try {
    const raw = localStorage.getItem(VERSENY_KEY)
    if (raw) return { resztvesz: false, alnev: '', ...(JSON.parse(raw) as Partial<VersenyBeallitas>) }
  } catch {
    // alapérték
  }
  return { resztvesz: false, alnev: '' }
}

type JatekContextValue = {
  allapot: JatekAllapot
  szintekSzama: number
  /** ünneplésre váró új jelvények csoportjai — egy csoport az egyszerre
   * (egy mentéssel) szerzett jelvények, ezek együtt jelennek meg; az első
   * csoport látszik épp */
  unnepelendo: Jelveny[][]
  unnepelve: () => void
  /** a még meg nem nézett új jelvények száma (menü-pötty) */
  nemLatott: number
  /** az ÜF megnyitotta a jelvényeim fület — eltűnik a menü-pötty */
  megnyitva: () => void
  /** az ÜF elhagyta a jelvényeim fület — eltűnik az "új!" jelölés */
  megnezve: () => void
  /** a legutóbb szerzett, még meg nem nézett jelvények azonosítói (kiemeléshez) */
  ujJelvenyek: Set<string>
  verseny: VersenyBeallitas
  setVerseny: (v: VersenyBeallitas) => void
}

const JatekContext = createContext<JatekContextValue | null>(null)

function maISO() {
  return new Date().toISOString().slice(0, 10)
}

export function JatekProvider({ children }: { children: ReactNode }) {
  const { getState } = useChecklist()
  // a játékban és az idővonalon a program mindenkinél fixen 12 szint (Marci, 2026.12.07.)
  const szintekSzama = PROGRAM_SZINTEK
  // 13 szintes tornaszint-sorrendnél a 13. szint extra (Marci, 2026.12.07.)
  const { clients } = useClients()
  const client = clients.find((c) => c.id === LOGGED_IN_UF_ID)
  const extraSzintek = client ? Math.max(0, suggestedSequence(client.variables).length - PROGRAM_SZINTEK) : 0
  const state = getState(LOGGED_IN_UF_ID)
  const allapot = useMemo(
    () => szamolJatek(state.entries, state.levelStartDates, maISO(), { szintekSzama, extraSzintek, aktualisSzint: state.currentLevel }),
    [state.entries, state.levelStartDates, state.currentLevel, szintekSzama, extraSzintek],
  )
  const megszerzett = useMemo(() => allapot.jelvenyek.filter((j) => j.datum), [allapot])

  const latott = useRef<Set<string> | null>(null)
  const [unnepelendo, setUnnepelendo] = useState<Jelveny[][]>([])
  const [ujJelvenyek, setUjJelvenyek] = useState<Set<string>>(new Set())
  const [potty, setPotty] = useState(0)

  useEffect(() => {
    if (!latott.current) {
      latott.current = new Set(megszerzett.map((j) => j.id))
      return
    }
    const ujak = megszerzett.filter((j) => !latott.current!.has(j.id))
    if (ujak.length === 0) return
    ujak.forEach((j) => latott.current!.add(j.id))
    setUnnepelendo((q) => [...q, ujak])
    setUjJelvenyek((s) => new Set([...s, ...ujak.map((j) => j.id)]))
    setPotty((p) => p + ujak.length)
  }, [megszerzett])

  const unnepelve = useCallback(() => setUnnepelendo((q) => q.slice(1)), [])
  const megnyitva = useCallback(() => setPotty(0), [])
  const megnezve = useCallback(() => setUjJelvenyek((s) => (s.size ? new Set() : s)), [])

  const [verseny, setVersenyState] = useState<VersenyBeallitas>(loadVerseny)
  const setVerseny = useCallback((v: VersenyBeallitas) => {
    setVersenyState(v)
    try {
      localStorage.setItem(VERSENY_KEY, JSON.stringify(v))
    } catch {
      // memóriában marad
    }
  }, [])

  return (
    <JatekContext.Provider value={{ allapot, szintekSzama, unnepelendo, unnepelve, nemLatott: potty, megnyitva, megnezve, ujJelvenyek, verseny, setVerseny }}>
      {children}
    </JatekContext.Provider>
  )
}

export function useJatek() {
  const ctx = useContext(JatekContext)
  if (!ctx) throw new Error('useJatek: hiányzik a JatekProvider')
  return ctx
}
