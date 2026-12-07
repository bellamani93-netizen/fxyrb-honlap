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

export type JatekIkon = 'pipa' | 'lang' | 'korona' | 'csillag' | 'gyemant' | 'trofea' | 'level' | 'sulyzo' | 'lepcso' | 'het' | 'javulas' | 'villam' | 'ora' | 'keljfel'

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
  /** a leírás nem tegező, ezért a GYT-nézetben is látszik (pl. keljfeljancsi) */
  semleges?: boolean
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
  /** a program szintjei az idővonalhoz (ld. SzintAllapot) */
  szintek: SzintAllapot[]
}

/** egy szint az idővonalon (2026.12.07., Marci kérésére: "legyen egy
 * idővonal, ahol követni is tudja") */
export type SzintAllapot = {
  szint: number
  allapot: 'kesz' | 'aktualis' | 'jovo'
  /** együttműködés (1–6. szint), utánkövetés (7–12. szint) vagy
   * extra (a 13. szint, ha az ügyfél tornaszint-sorrendje 13 szintes) */
  szakasz: 'egyuttmukodes' | 'utankovetes' | 'extra'
  /** kezdőnap; jövőbeli szintnél a várható (2 hetente) */
  kezdet: string
  /** utolsó nap; aktuális és jövőbeli szintnél a várható (kezdet + 13 nap) */
  veg: string
  /** eltelt napok a szinten (aktuálisnál a mai nappal együtt) */
  nap: number
  edzesnap: number
  tisztaEdzes: number
  /** átlagos nem hajolás a kitöltött napokon (null, ha nincs kitöltött nap) */
  atlagNemHajolas: number | null
  pont: number
  /** a szinten szerzett jelvények száma */
  jelvenyDb: number
  legend: boolean
  /** aktuális szintnél: hány hero nap van eddig megszakítás nélkül a szint
   * elejétől, és elveszett-e már a legend esély */
  legendHalad?: { most: number; elveszett: boolean }
}

export type JatekOpciok = {
  /** a program szintjeinek száma (alapból PROGRAM_SZINTEK = 12) */
  szintekSzama?: number
  /** a programon túli extra szintek száma (13 szintes tornaszint-sorrendnél 1;
   * Marci, 2026.12.07.: "mindenkinél 12 szint az együttműködés. a 13. az csak extra.") */
  extraSzintek?: number
  /** az ügyfél aktuális szintje — a magasabb (visszalépés előtti) szintek nem számítanak */
  aktualisSzint?: number
}

/** a program szintjeinek száma a játékban és az idővonalon: mindenkinél
 * fixen 12 (2026.12.07., Marci: "fix 12"), 12 × 2 hét = 24 hét */
export const PROGRAM_SZINTEK = 12
/** az együttműködés szintjei az idővonalon: 1–6. szint — a 6. szintet a
 * gyógytornász a 6. alkalmon még személyesen tanítja be, az utánkövetés a
 * 7. szinttől indul (2026.12.07., Marci) */
export const EGYUTTMUKODES_SZINTEK = 6
export const SZINT_NAP = 14
/** legend szint bónusza */
export const LEGEND_PONT = 100

// --- pontszabályok ---
export const PONT = {
  kitoltes: 2,
  elsoTisztaEdzes: 10,
  tovabbiTisztaEdzes: 6,
  tunetesEdzes: -6,
  /** szintlépés: a szint számával nő (2. szint 35, 3. szint 40 … 12. szint 85;
   * 2026.12.07. pontozás-hangolás, korábban 40 + 10 × szint) */
  szintlepesAlap: 25,
  szintlepesSzorzo: 5,
  /** king nap a nem hajolásra (2026.12.07.: +20 → +15, mert a 3 tünet
   * nélküli edzés már magában is sok pontot ér) */
  king: 15,
  hero: 10,
} as const

/** sorozat-mérföldkövek bónusza (2026.12.07. pontozás-hangolás: laposabb
 * skála, korábban a napok kétszerese, 6 … 336) */
export const SOROZAT_BONUSZ: Record<number, number> = { 3: 10, 7: 20, 14: 30, 21: 40, 30: 50, 60: 60, 90: 70, 120: 80, 168: 100 }

/** a programhoz igazítva (2026.12.07., Marci): 12 szint × 2 hét = 168 nap a csúcs */
export const SOROZAT_LEPCSOK = [3, 7, 14, 21, 30, 60, 90, 120, 168]
export const PROGRAM_NAP = 168
export const TUNETMENTES_LEPCSOK = [3, 7, 14, 30, 60, 90]
export const TUNET_ELMULT_NAP = 30

export function isTisztaEdzes(w: string) {
  return w === 'nem'
}

function tisztaEdzesek(e: ChecklistEntry) {
  return e.workouts.filter(isTisztaEdzes).length
}

// Fokozatok érték szerint növekvő sorrendben (2026.12.07., Marci): hero <
// king < legend. A hero és a king napi fokozat (a korábbi definíciók
// megcserélve), a legend egy teljes szintre szól (ld. szamolJatek).

/** hero nap: 90% fölötti nem hajolás ÉS aznap legalább 1 tünet nélküli edzés */
export function isHeroNap(e: ChecklistEntry) {
  return e.loadOptimization > 90 && tisztaEdzesek(e) >= 1
}

/** king nap: 95% fölötti nem hajolás ÉS aznap legalább 3 tünet nélküli
 * edzés — a king nap egyben hero nap is */
export function isKingNap(e: ChecklistEntry) {
  return e.loadOptimization > 95 && tisztaEdzesek(e) >= 3
}

/** nem hajolás: 50% alatt kifejezetten rossz … 90% nagyon jó; 90% fölött
 * edzés nélkül szintén "nagyon jó" (+6), hero napon +10, king napon +15 */
export function nemHajolasPont(e: ChecklistEntry): number {
  if (isKingNap(e)) return PONT.king
  if (isHeroNap(e)) return PONT.hero
  const szazalek = e.loadOptimization
  if (szazalek >= 90) return 6
  if (szazalek >= 80) return 4
  if (szazalek >= 70) return 2
  if (szazalek >= 50) return 0
  return -3
}

export function nemHajolasMinosites(e: ChecklistEntry): string {
  if (isKingNap(e)) return 'king'
  if (isHeroNap(e)) return 'hero'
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
  const kiemelt = isKingNap(e) ? 'king' : isHeroNap(e) ? 'hero' : undefined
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

export function szamolJatek(entriesIn: ChecklistEntry[], levelStartDatesIn: Record<number, string>, ma: string, opciok: JatekOpciok = {}): JatekAllapot {
  const szintekSzama = opciok.szintekSzama ?? PROGRAM_SZINTEK
  const osszesSzint = szintekSzama + Math.max(0, opciok.extraSzintek ?? 0)
  const levelStartDates = Object.fromEntries(
    Object.entries(levelStartDatesIn).filter(([l]) => opciok.aktualisSzint === undefined || Number(l) <= opciok.aktualisSzint),
  ) as Record<number, string>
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
    if (elso) addBonusz(elso.date, SOROZAT_BONUSZ[lepcso])
    jelvenyek.push({
      id: `sorozat-${lepcso}`,
      sor: 'sorozat',
      track: 'teljesitmeny',
      ikon: 'lang',
      ertek: String(lepcso),
      cim: `${lepcso} napos sorozat`,
      leiras: lepcso === PROGRAM_NAP ? 'A teljes program (24 hét) minden napján tornáztál.' : `${lepcso} egymást követő napon tornáztál.`,
      koronas: lepcso === PROGRAM_NAP,
      datum: elso?.date ?? null,
      halad: elso ? undefined : { most: sorozat, cel: lepcso },
    })
  }

  // --- szintlépés (2 hetente; a pont a szint számával nő) ---
  const szintek = Object.keys(levelStartDates).map(Number).filter((l) => l > 1).sort((a, b) => a - b)
  for (const l of szintek) {
    const d = levelStartDates[l]
    addBonusz(d, szintlepesPont(l))
    const extra = l > szintekSzama
    jelvenyek.push({ id: `szint-${l}`, sor: 'szint', track: 'teljesitmeny', ikon: 'lepcso', ertek: `${l}.`, cim: extra ? `${l}. szint (extra)` : `${l}. szint`, leiras: extra ? `Feljutottál az extra ${l}. tornaszintre.` : `Feljutottál a(z) ${l}. tornaszintre.`, datum: d })
  }
  const kovSzint = (szintek[szintek.length - 1] ?? 1) + 1
  if (kovSzint <= osszesSzint) {
    jelvenyek.push({ id: `szint-${kovSzint}`, sor: 'szint', track: 'teljesitmeny', ikon: 'lepcso', ertek: `${kovSzint}.`, cim: `${kovSzint}. szint`, leiras: `Feljutsz a(z) ${kovSzint}. tornaszintre.`, datum: null })
  }

  // --- legend szint: egy teljes szint (14 nap) minden napja legalább hero nap ---
  const byDateMind = new Map(entries.map((e) => [e.date, e]))
  const szintSzamok = Object.keys(levelStartDates).map(Number).sort((a, b) => a - b)
  const kovKezdet = (l: number) => {
    const k = szintSzamok.find((x) => x > l)
    return k !== undefined ? levelStartDates[k] : undefined
  }
  const legendDatum = new Map<number, string>()
  for (const l of szintSzamok) {
    const s = dayNum(levelStartDates[l])
    const kk = kovKezdet(l)
    if (kk !== undefined && dayNum(kk) - s < SZINT_NAP) continue // korábban lépett tovább: nem teljes szint
    const napjai = Array.from({ length: SZINT_NAP }, (_, i) => isoFromNum(s + i))
    if (napjai.every((d) => {
      const e = byDateMind.get(d)
      return !!e && isHeroNap(e)
    })) {
      legendDatum.set(l, napjai[SZINT_NAP - 1])
      addBonusz(napjai[SZINT_NAP - 1], LEGEND_PONT)
    }
  }
  // a legend-lépcsők a program szintjeit számolják (az extra szint legendje az idővonalon látszik)
  const legendSor = [...legendDatum.entries()].filter(([l]) => l <= szintekSzama).map(([, d]) => d).sort()
  const aktSzint = szintSzamok[szintSzamok.length - 1] ?? 1
  const legendHaladas = (() => {
    const kezd = levelStartDates[aktSzint]
    if (!kezd || legendDatum.has(aktSzint)) return { most: legendDatum.has(aktSzint) ? SZINT_NAP : 0, elveszett: false }
    let most = 0
    for (let n = dayNum(kezd); n <= dayNum(ma) && most < SZINT_NAP; n++) {
      const e = byDateMind.get(isoFromNum(n))
      if (e && isHeroNap(e)) most++
      else if (n < dayNum(ma)) return { most: 0, elveszett: true }
      else break
    }
    return { most, elveszett: false }
  })()
  // (a legend- és program-jelvények a hero/king után kerülnek a listába)
  const kesobbi: Jelveny[] = []
  for (let k = 1; k <= szintekSzama; k++) {
    const datum = legendSor[k - 1] ?? null
    const mind = k === szintekSzama
    kesobbi.push({
      id: `legend-${k}`,
      sor: 'legend',
      track: 'teljesitmeny',
      ikon: 'gyemant',
      ertek: k === 1 ? 'legend' : `×${k}`,
      cim: k === 1 ? 'első legend szint' : mind ? 'minden szint legend' : `${k} legend szint`,
      leiras:
        k === 1
          ? 'Egy teljes szint (14 nap) minden napja legalább hero nap volt.'
          : mind
            ? 'A program minden szintjén minden nap legalább hero nap volt.'
            : `${k} szinten volt a szint (14 nap) minden napja legalább hero nap.`,
      koronas: mind,
      datum,
      halad: datum || k !== legendSor.length + 1 ? undefined : { most: legendHaladas.most, cel: SZINT_NAP },
    })
  }

  // --- a program vége: az utolsó szint 14. napja is kitöltve ---
  const utolsoKezd = levelStartDates[szintekSzama]
  const programVege = utolsoKezd ? entries.find((e) => dayNum(e.date) >= dayNum(utolsoKezd) + SZINT_NAP - 1)?.date ?? null : null
  kesobbi.push({
    id: 'program',
    track: 'teljesitmeny',
    ikon: 'trofea',
    ertek: 'cél',
    cim: 'program teljesítve',
    leiras: `Végigcsináltad mind a(z) ${szintekSzama} szintet.`,
    koronas: true,
    datum: programVege,
  })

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
  // a heti pontba (és a legjobb hét rekordjába) a bónusz nem számít, csak a
  // napi teljesítmény; az összes pontba igen (2026.12.07. pontozás-hangolás:
  // "a nagy bónuszok ne döntsék el a heti versenyt")
  const hetek = new Map<string, number>()
  for (const n of napok) hetek.set(hetKezdete(n.date), (hetek.get(hetKezdete(n.date)) ?? 0) + n.osszes - n.bonusz)
  const hetiPont = hetek.get(hetKezdete(ma)) ?? 0

  // --- edzés-jelvények ---
  const elsoEdzes = entries.find((e) => e.workouts.length > 0)
  jelvenyek.unshift(
    { id: 'elso-edzes', track: 'teljesitmeny', ikon: 'sulyzo', ertek: '1.', cim: 'első edzés', leiras: 'Rögzítetted az első edzésedet.', datum: elsoEdzes?.date ?? null },
    ...[2, 3].map((db) => {
      const nap = entries.find((e) => e.workouts.filter(isTisztaEdzes).length >= db)
      return { id: `tiszta-${db}`, sor: 'tiszta', track: 'teljesitmeny' as const, ikon: 'sulyzo' as const, ertek: `${db}×`, cim: `${db} edzés/nap`, leiras: `Egy nap ${db}-${db === 3 ? 'szor' : 'szer'} tornáztál, végig korrekt kivitelezéssel.`, datum: nap?.date ?? null }
    }),
  )

  // --- hero és king (napi fokozatok) ---
  const heroSor = sorozatok(entries, isHeroNap)
  const elsoHero = entries.find(isHeroNap)
  const hero7 = entries.find((e) => (heroSor.get(e.date) ?? 0) >= 7)
  const kingSor = sorozatok(entries, isKingNap)
  const elsoKing = entries.find(isKingNap)
  const king7 = entries.find((e) => (kingSor.get(e.date) ?? 0) >= 7)
  jelvenyek.push(
    { id: 'hero-1', sor: 'hero', track: 'teljesitmeny', ikon: 'csillag', ertek: 'hero', cim: 'első hero napod', leiras: 'Egy napon 90% fölé vitted a nem hajolást, és tünet nélkül tornáztál.', datum: elsoHero?.date ?? null },
    { id: 'hero-7', sor: 'hero', track: 'teljesitmeny', ikon: 'csillag', ertek: '×7', cim: '7 hero nap egymás után', leiras: '7 egymást követő napon 90% fölött volt a nem hajolás, és mindegyik nap tünet nélkül tornáztál.', datum: hero7?.date ?? null, halad: hero7 ? undefined : { most: elo(heroSor, entries, ma), cel: 7 } },
    { id: 'king-1', sor: 'king', track: 'teljesitmeny', ikon: 'korona', ertek: 'king', cim: 'első king napod', leiras: 'Egy napon 95% fölé vitted a nem hajolást, és legalább 3-szor tornáztál tünet nélkül.', datum: elsoKing?.date ?? null },
    { id: 'king-7', sor: 'king', track: 'teljesitmeny', ikon: 'korona', ertek: '×7', cim: '7 king nap egymás után', leiras: '7 egymást követő napon 95% fölött volt a nem hajolás, és mindegyik nap legalább 3-szor tornáztál tünet nélkül.', datum: king7?.date ?? null, halad: king7 ? undefined : { most: elo(kingSor, entries, ma), cel: 7 } },
    ...kesobbi,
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
  // keljfeljancsi: minden visszajavult tünetromlás külön jelvény; előre nem
  // látszik a listában, csak ha megszerezte
  keljfeljancsiNapok(entries).forEach((datum, i) => {
    jelvenyek.push({
      id: `keljfel-${i + 1}`,
      track: 'tunet',
      ikon: 'keljfel',
      ertek: `${i + 1}.`,
      cim: `${i + 1}. keljfeljancsi`,
      // Marci szövege (2026.12.07.)
      leiras: 'Keljfeljancsi-díj: sikerült kimászni egy gödörből tünetromlás után. Ez is a játék része!',
      semleges: true,
      datum,
    })
  })

  const rekordok: Rekordok = {
    leghosszabbSorozat: maxSorozat,
    legjobbHet: Math.max(0, ...hetek.values()),
    legtobbTisztaEdzesEgyNap: Math.max(0, ...entries.map((e) => e.workouts.filter(isTisztaEdzes).length)),
    leghosszabbKingSorozat: Math.max(0, ...kingSor.values()),
    leghosszabbHeroSorozat: Math.max(0, ...heroSor.values()),
    osszesPont,
  }

  // --- idővonal ---
  const aktKezd = levelStartDates[aktSzint] ?? entries[0]?.date ?? ma
  const szintAllapotok: SzintAllapot[] = []
  for (let l = 1; l <= osszesSzint; l++) {
    const tenyleges = levelStartDates[l]
    const allapot: SzintAllapot['allapot'] = l < aktSzint ? 'kesz' : l === aktSzint ? 'aktualis' : 'jovo'
    const kezdet = tenyleges ?? isoFromNum(dayNum(aktKezd) + (l - aktSzint) * SZINT_NAP)
    const kk = kovKezdet(l)
    const veg = allapot === 'kesz' && kk ? isoFromNum(dayNum(kk) - 1) : isoFromNum(dayNum(kezdet) + SZINT_NAP - 1)
    const vegSzamolt = allapot === 'aktualis' ? ma : veg
    const benne = (d: string) => d >= kezdet && d <= vegSzamolt
    const napjai = allapot === 'jovo' ? [] : entries.filter((e) => benne(e.date))
    const kitoltott = napjai.length
    szintAllapotok.push({
      szint: l,
      allapot,
      szakasz: l <= EGYUTTMUKODES_SZINTEK ? 'egyuttmukodes' : l <= szintekSzama ? 'utankovetes' : 'extra',
      kezdet,
      veg,
      nap: allapot === 'jovo' ? 0 : Math.max(0, dayNum(vegSzamolt) - dayNum(kezdet) + 1),
      edzesnap: napjai.filter((e) => e.workouts.length > 0).length,
      tisztaEdzes: napjai.reduce((s, e) => s + tisztaEdzesek(e), 0),
      atlagNemHajolas: kitoltott ? Math.round(napjai.reduce((s, e) => s + e.loadOptimization, 0) / kitoltott) : null,
      pont: allapot === 'jovo' ? 0 : napok.filter((n) => benne(n.date)).reduce((s, n) => s + n.osszes, 0),
      jelvenyDb: allapot === 'jovo' ? 0 : jelvenyek.filter((j) => j.datum && benne(j.datum)).length,
      legend: legendDatum.has(l),
      legendHalad: allapot === 'aktualis' ? legendHaladas : undefined,
    })
  }

  return { napok, hetiPont, osszesPont, sorozat, rekordok, jelvenyek, szintek: szintAllapotok }
}

/** szintlépés pontja: 2. szint 35, 3. szint 40 … 12. szint 85 */
export function szintlepesPont(szint: number) {
  return PONT.szintlepesAlap + PONT.szintlepesSzorzo * szint
}

/** a rekord-kategóriák; az ikon a verseny fül kategória-dobozainak pajzsán látszik */
export const REKORD_NEVEK: { kulcs: keyof Rekordok; cim: string; egyseg: string; ikon: JatekIkon }[] = [
  { kulcs: 'leghosszabbSorozat', cim: 'leghosszabb edzés-sorozat', egyseg: 'nap', ikon: 'lang' },
  { kulcs: 'legjobbHet', cim: 'legjobb heti pontszám', egyseg: 'pont', ikon: 'het' },
  { kulcs: 'legtobbTisztaEdzesEgyNap', cim: 'legtöbb tünet nélküli edzés egy napon', egyseg: 'edzés', ikon: 'sulyzo' },
  { kulcs: 'leghosszabbHeroSorozat', cim: 'leghosszabb hero-sorozat', egyseg: 'nap', ikon: 'csillag' },
  { kulcs: 'leghosszabbKingSorozat', cim: 'leghosszabb king-sorozat', egyseg: 'nap', ikon: 'korona' },
  { kulcs: 'osszesPont', cim: 'összes gyűjtött pont', egyseg: 'pont', ikon: 'trofea' },
]

/** Keljfeljancsi (2026.12.07., Marci kérésére: "a tünetek közé kerül be,
 * amikor egy következetes tünetromlás (időtartam és/vagy tünet erősség nőtt 3
 * napon keresztül, vagy legalább ennyi ideig maradt a rossz állapotban, majd
 * utána visszajavult a romlás előtti szintre). Annyi keljfeljancsit osztunk,
 * ahányszor ez megismétlődik."). Marci döntései:
 * - a romlás előtti szint: a romlás előtti 3 kitöltött nap átlaga, külön az
 *   intenzitásra és az időtartamra;
 * - romlott nap: az intenzitás VAGY az időtartam e fölött van; legalább 3
 *   egymást követő kitöltött ilyen nap kell (a kitöltetlen napokat
 *   átugorjuk);
 * - visszajavulás: az első nap, amikor MINDKETTŐ legfeljebb a romlás előtti
 *   szinten van — ezen a napon jár a jelvény.
 * Visszaadja a visszajavulások napjait, időrendben. */
export function keljfeljancsiNapok(entriesIn: ChecklistEntry[]): string[] {
  const entries = [...entriesIn].sort((a, b) => (a.date < b.date ? -1 : 1))
  const napok: string[] = []
  let i = 3
  while (i < entries.length) {
    const elotte = entries.slice(i - 3, i)
    const refInt = elotte.reduce((s, e) => s + e.symptomIntensity, 0) / 3
    const refIdo = elotte.reduce((s, e) => s + e.symptomDurationHours, 0) / 3
    const rosszabb = (e: ChecklistEntry) => e.symptomIntensity > refInt || e.symptomDurationHours > refIdo
    if (!rosszabb(entries[i])) {
      i++
      continue
    }
    let j = i
    while (j < entries.length && rosszabb(entries[j])) j++
    // j: az első nem rosszabb (= mindkettő visszaállt) nap, ha van
    if (j - i >= 3 && j < entries.length) napok.push(entries[j].date)
    i = j + 1
  }
  return napok
}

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
    king: n === 1 ? 10 : 50,
    hero: n === 1 ? 8 : 30,
    legend: 100 + n,
    program: 500,
    sorozat: n, // 3, 7, 14 … 365 nap
    'tokeletes-het': 20,
    szint: 25,
    'elso-javulas': 1,
    int: n / 5, // −25% → 5 … −75% → 15
    ido: n / 5,
    tm: n === 1 ? 2 : n, // 1., 3, 7, 14 … 90 tünetmentes nap
    keljfel: 3 + n / 100, // a többszöri keljfeljancsi a későbbi előbb
  }
  return (j.koronas ? 1_000_000 : 0) + (j.track === 'teljesitmeny' ? 10_000 : 0) + (nehezseg[sor] ?? 0)
}
