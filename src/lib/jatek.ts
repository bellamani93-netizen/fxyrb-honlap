import type { ChecklistEntry } from '../context/ChecklistContext'

// Játék — jutalmazási logika (2026.12.04., Marci kérésére; a teljes
// szabálykönyv: "Játék – logika.md"). Minden a napi checklist-bejegyzésekből
// SZÁRMAZTATOTT — külön tárolt pont/jelvény nincs, így a számítás mindig
// egyezik a rögzített adatokkal.
// Két pálya:
// - teljesítmény: pont + jelvény, ebből van verseny;
// - tünet: CSAK jelvény (nincs pont, nincs verseny), a kiindulópont az első
//   checklist-nap, a javulás 7 napos átlaggal mérve.

export type Track = 'teljesitmeny' | 'tunet'

export type JatekIkon = 'lang' | 'korona' | 'csillag' | 'trofea' | 'level' | 'sulyzo' | 'lepcso' | 'het' | 'javulas' | 'villam' | 'ora'

export type Jelveny = {
  id: string
  track: Track
  ikon: JatekIkon
  /** a pajzson, az ikon alatt (pl. "7", "king", "−50%") */
  ertek: string
  cim: string
  leiras: string
  /** koronás pajzs — a csúcsjelvények */
  koronas?: boolean
  /** lépcsős sorozat (pl. 3/7/14 napos) azonosítója — a jelvénytár
   * sorozatonként csak a megszerzetteket és a következőt mutatja alapból */
  sor?: string
  /** megszerzés napja ("yyyy-mm-dd"); `null`, ha még nincs meg */
  datum: string | null
  /** zárolt jelvény haladása (pl. sorozat 5/7) */
  halad?: { most: number; cel: number; egyseg?: string }
}

export type NapiPont = {
  date: string
  kitoltes: number
  edzes: number
  nemHajolas: number
  /** king vagy hero nap volt-e (a tételes heti listában látszik) */
  kiemelt?: 'king' | 'hero'
  bonusz: number
  osszes: number
}

export type Rekordok = {
  leghosszabbSorozat: number
  legjobbHet: number
  legtobbTisztaEdzesEgyNap: number
  leghosszabbKingSorozat: number
  leghosszabbHeroSorozat: number
  osszesPont: number
}

export type JatekAllapot = {
  napok: NapiPont[]
  hetiPont: number
  osszesPont: number
  /** a még élő edzés-sorozat (ha ma még nincs edzés, de tegnap volt, él) */
  sorozat: number
  rekordok: Rekordok
  jelvenyek: Jelveny[]
}

// --- pontszabályok ---
export const PONT = {
  kitoltes: 2,
  elsoTisztaEdzes: 10,
  tovabbiTisztaEdzes: 6,
  tunetesEdzes: -6,
  szintlepes: 50,
  /** sorozat-mérföldkő bónusza: napok × ennyi */
  sorozatSzorzo: 2,
} as const

export const SOROZAT_LEPCSOK = [3, 7, 14, 21, 30, 60, 90, 180, 365]
export const TUNETMENTES_LEPCSOK = [3, 7, 14, 30, 60, 90]
export const TUNET_ELMULT_NAP = 30

export function isTisztaEdzes(w: string) {
  return w === 'nem'
}

function tisztaEdzesek(e: ChecklistEntry) {
  return e.workouts.filter(isTisztaEdzes).length
}

/** king nap (2026.12.04., Marci): 90% fölötti nem hajolás ÉS aznap legalább
 * 1 tünet nélküli edzés */
export function isKingNap(e: ChecklistEntry) {
  return e.loadOptimization > 90 && tisztaEdzesek(e) >= 1
}

/** hero nap (2026.12.04., Marci): 95% fölötti nem hajolás ÉS aznap legalább
 * 3 tünet nélküli edzés — a hero nap egyben king nap is */
export function isHeroNap(e: ChecklistEntry) {
  return e.loadOptimization > 95 && tisztaEdzesek(e) >= 3
}

/** nem hajolás: 50% alatt kifejezetten rossz … 90% nagyon jó; 90% fölött
 * edzés nélkül szintén "nagyon jó" (+6), king napon +10, hero napon +20 */
export function nemHajolasPont(e: ChecklistEntry): number {
  if (isHeroNap(e)) return 20
  if (isKingNap(e)) return 10
  const szazalek = e.loadOptimization
  if (szazalek >= 90) return 6
  if (szazalek >= 80) return 4
  if (szazalek >= 70) return 2
  if (szazalek >= 50) return 0
  return -3
}

export function nemHajolasMinosites(e: ChecklistEntry): string {
  if (isHeroNap(e)) return 'hero'
  if (isKingNap(e)) return 'king'
  const szazalek = e.loadOptimization
  if (szazalek >= 90) return 'nagyon jó'
  if (szazalek >= 80) return 'jó'
  if (szazalek >= 70) return 'közepes'
  if (szazalek >= 50) return 'rossz'
  return 'kifejezetten rossz'
}

export function isTunetmentesNap(e: ChecklistEntry) {
  return e.symptomIntensity === 0 && e.symptomDurationHours === 0
}

// --- dátum-segédek ("yyyy-mm-dd", UTC-ben számolva, mint a checklist) ---
const DAY = 86400000
function dayNum(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / DAY
}
function isoFromNum(n: number) {
  return new Date(n * DAY).toISOString().slice(0, 10)
}
/** a hét hétfője (hétfő–vasárnap hét) */
export function hetKezdete(iso: string) {
  const n = dayNum(iso)
  const wd = (new Date(n * DAY).getUTCDay() + 6) % 7
  return isoFromNum(n - wd)
}

function napiAlap(e: ChecklistEntry): Omit<NapiPont, 'bonusz' | 'osszes'> {
  const kiemelt = isHeroNap(e) ? 'hero' : isKingNap(e) ? 'king' : undefined
  const tiszta = e.workouts.filter(isTisztaEdzes).length
  const tunetes = e.workouts.length - tiszta
  const edzes = (tiszta > 0 ? PONT.elsoTisztaEdzes + (tiszta - 1) * PONT.tovabbiTisztaEdzes : 0) + tunetes * PONT.tunetesEdzes
  return { date: e.date, kitoltes: PONT.kitoltes, edzes, nemHajolas: nemHajolasPont(e), kiemelt }
}

/** egymást követő napok sorozata: minden naphoz a sorozat hossza azon a napon (a feltétel teljesülésekor) */
function sorozatok(entries: ChecklistEntry[], feltetel: (e: ChecklistEntry) => boolean): Map<string, number> {
  const out = new Map<string, number>()
  let prev: number | null = null
  let run = 0
  for (const e of entries) {
    const n = dayNum(e.date)
    if (feltetel(e)) {
      run = prev !== null && n - prev === 1 && run > 0 ? run + 1 : 1
    } else {
      run = 0
    }
    prev = n
    out.set(e.date, run)
  }
  return out
}

/** az élő sorozat: a mai, vagy ha ma még nincs ilyen nap, a tegnapi */
function elo(sor: Map<string, number>, entries: ChecklistEntry[], ma: string) {
  const last = entries[entries.length - 1]
  if (!last) return 0
  const diff = dayNum(ma) - dayNum(last.date)
  if (diff > 1) return 0
  const v = sor.get(last.date) ?? 0
  // ha a mai bejegyzés nem teljesíti, de tegnap még élt, a mai nap még nincs lezárva
  if (diff === 0 && v === 0) {
    const prev = entries[entries.length - 2]
    if (prev && dayNum(last.date) - dayNum(prev.date) === 1) return sor.get(prev.date) ?? 0
  }
  return v
}

export function szamolJatek(entriesIn: ChecklistEntry[], levelStartDates: Record<number, string>, ma: string): JatekAllapot {
  const entries = [...entriesIn].sort((a, b) => (a.date < b.date ? -1 : 1))
  const jelvenyek: Jelveny[] = []
  const bonuszok = new Map<string, number>()
  const addBonusz = (date: string, p: number) => bonuszok.set(date, (bonuszok.get(date) ?? 0) + p)

  // --- edzés-sorozat ---
  const edzesSor = sorozatok(entries, (e) => e.workouts.length > 0)
  const sorozat = elo(edzesSor, entries, ma)
  const maxSorozat = Math.max(0, ...edzesSor.values())
  for (const lepcso of SOROZAT_LEPCSOK) {
    const elso = entries.find((e) => (edzesSor.get(e.date) ?? 0) >= lepcso)
    if (elso) addBonusz(elso.date, lepcso * PONT.sorozatSzorzo)
    jelvenyek.push({
      id: `sorozat-${lepcso}`,
      sor: 'sorozat',
      track: 'teljesitmeny',
      ikon: 'lang',
      ertek: String(lepcso),
      cim: `${lepcso} napos sorozat`,
      leiras: `${lepcso} egymást követő napon tornáztál.`,
      koronas: lepcso === 365,
      datum: elso?.date ?? null,
      halad: elso ? undefined : { most: sorozat, cel: lepcso },
    })
  }

  // --- szintlépés (a GYT léptet) ---
  const szintek = Object.keys(levelStartDates).map(Number).filter((l) => l > 1).sort((a, b) => a - b)
  for (const l of szintek) {
    const d = levelStartDates[l]
    addBonusz(d, PONT.szintlepes)
    jelvenyek.push({ id: `szint-${l}`, sor: 'szint', track: 'teljesitmeny', ikon: 'lepcso', ertek: `${l}.`, cim: `${l}. szint`, leiras: `Feljutottál a(z) ${l}. tornaszintre.`, datum: d })
  }
  const kovSzint = (szintek[szintek.length - 1] ?? 1) + 1
  jelvenyek.push({ id: `szint-${kovSzint}`, sor: 'szint', track: 'teljesitmeny', ikon: 'lepcso', ertek: `${kovSzint}.`, cim: `${kovSzint}. szint`, leiras: `Feljutsz a(z) ${kovSzint}. tornaszintre.`, datum: null })

  // --- napi pontok ---
  const napok: NapiPont[] = entries.map((e) => {
    const alap = napiAlap(e)
    const bonusz = bonuszok.get(e.date) ?? 0
    bonuszok.delete(e.date)
    return { ...alap, bonusz, osszes: alap.kitoltes + alap.edzes + alap.nemHajolas + bonusz }
  })
  // bejegyzés nélküli napra eső bónusz (pl. szintlépés kitöltés előtt)
  for (const [date, p] of bonuszok) napok.push({ date, kitoltes: 0, edzes: 0, nemHajolas: 0, bonusz: p, osszes: p })
  napok.sort((a, b) => (a.date < b.date ? -1 : 1))

  const osszesPont = napok.reduce((s, n) => s + n.osszes, 0)
  const hetek = new Map<string, number>()
  for (const n of napok) hetek.set(hetKezdete(n.date), (hetek.get(hetKezdete(n.date)) ?? 0) + n.osszes)
  const hetiPont = hetek.get(hetKezdete(ma)) ?? 0

  // --- edzés-jelvények ---
  const elsoEdzes = entries.find((e) => e.workouts.length > 0)
  jelvenyek.unshift(
    { id: 'elso-edzes', track: 'teljesitmeny', ikon: 'sulyzo', ertek: '1.', cim: 'első edzés', leiras: 'Rögzítetted az első edzésedet.', datum: elsoEdzes?.date ?? null },
    ...[2, 3].map((db) => {
      const nap = entries.find((e) => e.workouts.filter(isTisztaEdzes).length >= db)
      return { id: `tiszta-${db}`, sor: 'tiszta', track: 'teljesitmeny' as const, ikon: 'sulyzo' as const, ertek: `${db}×`, cim: `${db}× egy nap, tünet nélkül`, leiras: `Egy napon ${db}-szor tornáztál, és egyik edzés közben sem volt tüneted.`, datum: nap?.date ?? null }
    }),
  )

  // --- king és hero ---
  const kingSor = sorozatok(entries, isKingNap)
  const elsoKing = entries.find(isKingNap)
  const king7 = entries.find((e) => (kingSor.get(e.date) ?? 0) >= 7)
  const heroSor = sorozatok(entries, isHeroNap)
  const elsoHero = entries.find(isHeroNap)
  const hero7 = entries.find((e) => (heroSor.get(e.date) ?? 0) >= 7)
  jelvenyek.push(
    { id: 'king-1', sor: 'king', track: 'teljesitmeny', ikon: 'korona', ertek: 'king', cim: 'első king nap', leiras: 'Egy napon 90% fölé vitted a nem hajolást, és tünet nélkül tornáztál.', datum: elsoKing?.date ?? null },
    { id: 'king-7', sor: 'king', track: 'teljesitmeny', ikon: 'korona', ertek: '×7', cim: '7 king nap egymás után', leiras: '7 egymást követő napon 90% fölött volt a nem hajolás, és mindegyik nap tünet nélkül tornáztál.', datum: king7?.date ?? null, halad: king7 ? undefined : { most: elo(kingSor, entries, ma), cel: 7 } },
    { id: 'hero-1', sor: 'hero', track: 'teljesitmeny', ikon: 'csillag', ertek: 'hero', cim: 'első hero nap', leiras: 'Egy napon 95% fölé vitted a nem hajolást, és legalább 3-szor tornáztál tünet nélkül.', datum: elsoHero?.date ?? null },
    { id: 'hero-7', sor: 'hero', track: 'teljesitmeny', ikon: 'csillag', ertek: '×7', cim: '7 hero nap egymás után', leiras: '7 egymást követő napon 95% fölött volt a nem hajolás, és mindegyik nap legalább 3-szor tornáztál tünet nélkül.', datum: hero7?.date ?? null, halad: hero7 ? undefined : { most: elo(heroSor, entries, ma), cel: 7 } },
  )

  // --- tökéletes hét: mind a 7 nap tünet nélküli edzés és legalább 80% nem hajolás ---
  const byDate = new Map(entries.map((e) => [e.date, e]))
  const jo = (e?: ChecklistEntry) => !!e && e.workouts.some(isTisztaEdzes) && e.loadOptimization >= 80
  let tokeletes: string | null = null
  for (const hk of [...new Set(entries.map((e) => hetKezdete(e.date)))].sort()) {
    const napjai = Array.from({ length: 7 }, (_, i) => isoFromNum(dayNum(hk) + i))
    if (napjai.every((d) => jo(byDate.get(d)))) {
      tokeletes = napjai[6]
      break
    }
  }
  const eHetJo = Array.from({ length: 7 }, (_, i) => isoFromNum(dayNum(hetKezdete(ma)) + i)).filter((d) => jo(byDate.get(d))).length
  jelvenyek.push({ id: 'tokeletes-het', track: 'teljesitmeny', ikon: 'het', ertek: '7/7', cim: 'tökéletes hét', leiras: 'Egy hét minden napján tünet nélkül tornáztál, és legalább 80% volt a nem hajolás.', datum: tokeletes, halad: tokeletes ? undefined : { most: eHetJo, cel: 7 } })

  // --- tünet-jelvények (pont nélkül) ---
  const alap = entries[0]
  const tmSor = sorozatok(entries, isTunetmentesNap)
  const tmElo = elo(tmSor, entries, ma)
  if (alap) {
    const atlag = (d: string, f: (e: ChecklistEntry) => number) => {
      const n = dayNum(d)
      const ablak = entries.filter((e) => dayNum(e.date) <= n && dayNum(e.date) > n - 7)
      return ablak.reduce((s, e) => s + f(e), 0) / ablak.length
    }
    const csokkenes = (d: string, f: (e: ChecklistEntry) => number) => {
      const b = f(alap)
      return b > 0 ? (b - atlag(d, f)) / b : 0
    }
    const int = (e: ChecklistEntry) => e.symptomIntensity
    const ido = (e: ChecklistEntry) => e.symptomDurationHours
    const elsoJav = entries.find((e) => atlag(e.date, int) < int(alap))
    jelvenyek.push({ id: 'elso-javulas', track: 'tunet', ikon: 'javulas', ertek: '↓', cim: 'első javulás', leiras: 'A heti átlagos tünet-intenzitásod először alacsonyabb, mint a kiindulópont.', datum: elsoJav?.date ?? null })
    const utolso = entries[entries.length - 1].date
    for (const [nev, f, ikon, b] of [['intenzitás', int, 'villam', int(alap)], ['időtartam', ido, 'ora', ido(alap)]] as const) {
      if (b <= 0) continue
      for (const p of [25, 50, 75]) {
        const nap = entries.find((e) => csokkenes(e.date, f) >= p / 100)
        jelvenyek.push({
          id: `${nev === 'intenzitás' ? 'int' : 'ido'}-${p}`,
          sor: nev === 'intenzitás' ? 'int' : 'ido',
          track: 'tunet',
          ikon,
          ertek: `−${p}%`,
          cim: `${nev} −${p}%`,
          leiras: `A tüneted heti átlagos ${nev}a ${p}%-kal csökkent a kiindulóhoz képest.`,
          datum: nap?.date ?? null,
          halad: nap ? undefined : { most: Math.max(0, Math.round(csokkenes(utolso, f) * 100)), cel: p, egyseg: '%' },
        })
      }
    }
  }
  const elsoTm = entries.find(isTunetmentesNap)
  jelvenyek.push({ id: 'tm-1', sor: 'tm', track: 'tunet', ikon: 'level', ertek: '1.', cim: '1. tünetmentes napod', leiras: 'Egy teljes napod tünet nélkül telt.', datum: elsoTm?.date ?? null })
  for (const lepcso of TUNETMENTES_LEPCSOK) {
    const nap = entries.find((e) => (tmSor.get(e.date) ?? 0) >= lepcso)
    const elmult = lepcso === TUNET_ELMULT_NAP
    jelvenyek.push({
      id: `tm-${lepcso}`,
      sor: 'tm',
      track: 'tunet',
      ikon: 'level',
      ertek: String(lepcso),
      cim: elmult ? 'tünetem elmúlt' : `${lepcso} tünetmentes nap`,
      leiras: `${lepcso} egymást követő napod telt tünet nélkül.`,
      koronas: elmult,
      datum: nap?.date ?? null,
      halad: nap ? undefined : { most: tmElo, cel: lepcso },
    })
  }

  const rekordok: Rekordok = {
    leghosszabbSorozat: maxSorozat,
    legjobbHet: Math.max(0, ...hetek.values()),
    legtobbTisztaEdzesEgyNap: Math.max(0, ...entries.map((e) => e.workouts.filter(isTisztaEdzes).length)),
    leghosszabbKingSorozat: Math.max(0, ...kingSor.values()),
    leghosszabbHeroSorozat: Math.max(0, ...heroSor.values()),
    osszesPont,
  }

  return { napok, hetiPont, osszesPont, sorozat, rekordok, jelvenyek }
}

/** a rekord-kategóriák; az ikon a verseny fül kategória-dobozainak pajzsán látszik */
export const REKORD_NEVEK: { kulcs: keyof Rekordok; cim: string; egyseg: string; ikon: JatekIkon }[] = [
  { kulcs: 'leghosszabbSorozat', cim: 'leghosszabb edzés-sorozat', egyseg: 'nap', ikon: 'lang' },
  { kulcs: 'legjobbHet', cim: 'legjobb heti pontszám', egyseg: 'pont', ikon: 'het' },
  { kulcs: 'legtobbTisztaEdzesEgyNap', cim: 'legtöbb tünet nélküli edzés egy napon', egyseg: 'edzés', ikon: 'sulyzo' },
  { kulcs: 'leghosszabbKingSorozat', cim: 'leghosszabb king-sorozat', egyseg: 'nap', ikon: 'korona' },
  { kulcs: 'leghosszabbHeroSorozat', cim: 'leghosszabb hero-sorozat', egyseg: 'nap', ikon: 'csillag' },
  { kulcs: 'osszesPont', cim: 'összes gyűjtött pont', egyseg: 'pont', ikon: 'trofea' },
]

/** a jelvény "értéke" az egyszerre szerzett jelvények sorrendjéhez (2026.12.04.,
 * Marci kérésére: a legértékesebb középen, nagyobban). Sorrend: koronás >
 * teljesítmény > tünet; egy csoporton belül a nehezebben elérhető előbb. */
export function jelvenyErtek(j: Pick<Jelveny, 'id' | 'track' | 'koronas'>): number {
  const m = /^(.*?)-(\d+)$/.exec(j.id)
  const sor = m ? m[1] : j.id
  const n = m ? Number(m[2]) : 0
  const nehezseg: Record<string, number> = {
    'elso-edzes': 1,
    tiszta: n, // 2× / 3× egy nap
    king: n === 1 ? 8 : 30,
    hero: n === 1 ? 10 : 50,
    sorozat: n, // 3, 7, 14 … 365 nap
    'tokeletes-het': 20,
    szint: 25,
    'elso-javulas': 1,
    int: n / 5, // −25% → 5 … −75% → 15
    ido: n / 5,
    tm: n === 1 ? 2 : n, // 1., 3, 7, 14 … 90 tünetmentes nap
  }
  return (j.koronas ? 1_000_000 : 0) + (j.track === 'teljesitmeny' ? 10_000 : 0) + (nehezseg[sor] ?? 0)
}
