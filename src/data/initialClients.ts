import { codeLabel, type ClientVariables } from './tornaSzintek'

// Az ügyfél-nyilvántartás EGYETLEN, közös forrása — korábban a SALES
// (salesClients.ts) és a GYT (gytClients.ts) szerepkör KÜLÖN, egymástól
// független listát vezetett ugyanazokról a valós emberekről, saját,
// véletlenül ütköző azonosítókkal (ld. Design jegyzet 48. pont) — emiatt egy
// SALES által frissen felvett/hozzárendelt ügyfél nem jelent meg a GYT
// "ügyfeleim" listájában "új"-ként. Ez az összevont modell mindkét szerepkör
// mezőit hordozza egyetlen rekordban (2026.09.01., Marci kérésére).

export type LevelState = 'lezart' | 'nyitva' | 'zarolt'

export type GytLevel = {
  num: number
  state: LevelState
  video?: string
  note?: string
}

export type Client = {
  id: string
  name: string
  email: string
  phone: string
  note?: string
  // --- SALES-oldali mezők ---
  /** befizette-e a csomagot. */
  paid: boolean
  /** dátum+idő az első konzultációhoz (datetime-local). */
  startTime?: string
  /** melyik GYT-hez van rendelve (initialColleagues id-je, pl. 'kollegabor') — null/undefined, ha még nincs hozzárendelve senkihez. */
  assignedGytId?: string
  // --- GYT-oldali mezők ---
  /** a SALES épp most rendelte ehhez a GYT-hez, a GYT még nem kezdte el vele a video-kiosztást. */
  isNew?: boolean
  /** csak akkor van értéke, ha a GYT már ténylegesen elkezdte a videókiosztást ennél az ügyfélnél. */
  mode?: 'kozben' | 'utana'
  levels?: GytLevel[]
  history?: { num: number; video: string }[]
  bulkLevels?: { num: number; video: string | null; note?: string }[]
  /** az állapotfelmérő ("limitációk") panel értékei — korábban egy külön, id szerint kulcsolt map volt (initialVariables), most a rekord része, hogy sose maradhasson hiányzó bejegyzés. */
  variables: ClientVariables
  /** a 10 hetes aktív együttműködés utáni programfázis (2026.09.21., Marci
   * kérésére, a GYT "ügyfeleim" szűrőjéhez) — undefined/hiányzó mező azt
   * jelenti, hogy az együttműködés még AKTÍV (nincs lezárva). A tényleges
   * beállítás egy KÉSŐBBI, még nem megépített funkcióval történik majd: a
   * GYT az utolsó (10. heti) konzultáción egy gombbal lezárja az
   * együttműködést ('utankovetes'-re állítva), majd a 14 hetes utánkövetés
   * leteltével, egy értesítés után kézzel archiválja ('archivalt'-ra
   * állítva). Amíg ez a lezáró funkció nem létezik, egyetlen demó-ügyfélnél
   * sincs beállítva — a rá épülő 2 szűrő-kategória emiatt egyelőre mindig
   * üres listát ad. */
  programPhase?: 'utankovetes' | 'archivalt'
  /** DEMÓ-előzmény a párhuzamos kapacitás idővonalához (2026.12.04.): a 2–6.
   * alkalom már megtörtént dátumai ("yyyy-mm-dd") a meglévő demó-ügyfeleknél
   * (Péter, Kovács Gábor), mert ezek az alkalmak sosem lettek a naptárban
   * rögzítve. Élesben ez a naptárból jön (a kapacitás-nézet a
   * `getClientConsultations` tényleges foglalásait is hozzáveszi). */
  demoConsultationDates?: string[]
}

export const DEFAULT_VARIABLES: ClientVariables = {
  painLocation: 'also',
  proneOk: true,
  shoulderOk: true,
  kneePain: false,
  highBloodPressure: false,
}

// --- demó-ügyfelek a párhuzamos kapacitás idővonalához (2026.12.04.) ---
// A mai naphoz képest relatív dátumokkal, hogy a demó mindig élethű legyen:
// minden GYT-nél vannak aktív, utánkövetésben lévő és lezárt ügyfelek, néhány
// alkalom 2 hétnél később (csúszással), egy-egy ügyfél pedig a jövőben indul.
const DEMO_TODAY = new Date()
function rel(days: number): string {
  const d = new Date(DEMO_TODAY)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
function capacityDemoClient(
  id: string,
  name: string,
  gytId: string,
  startDays: number,
  laterDays: number[],
  programPhase?: Client['programPhase'],
): Client {
  const slug = id.replace(/-/g, '.')
  return {
    id,
    name,
    email: `${slug}@pelda.hu`,
    phone: `+36 30 ${String(100 + (id.length * 37) % 900)} ${String(1000 + (name.length * 613) % 9000)}`,
    paid: true,
    startTime: `${rel(startDays)}T10:00`,
    assignedGytId: gytId,
    variables: DEFAULT_VARIABLES,
    demoConsultationDates: laterDays.map(rel),
    programPhase,
  }
}
const every2Weeks = (startDays: number, count: number) => Array.from({ length: count }, (_, i) => startDays + 14 * (i + 1))

const capacityDemoClients: Client[] = [
  // Kollé Gábor — 6 aktív (egy jövőben induló is), mellettük Péter és Kovács Gábor utánkövetésben
  capacityDemoClient('szabo-adam', 'Szabó Ádám', 'kollegabor', -63, every2Weeks(-63, 4)),
  capacityDemoClient('horvath-levente', 'Horváth Levente', 'kollegabor', -56, every2Weeks(-56, 3)),
  capacityDemoClient('molnar-kata', 'Molnár Kata', 'kollegabor', -42, [-28, -7, 7]),
  capacityDemoClient('nemeth-zsofia', 'Németh Zsófia', 'kollegabor', -21, [-7]),
  capacityDemoClient('kiss-tamas', 'Kiss Tamás', 'kollegabor', -7, []),
  capacityDemoClient('farkas-peter', 'Farkas Péter', 'kollegabor', 5, []),
  capacityDemoClient('balazs-ildiko', 'Balázs Ildikó', 'kollegabor', -98, every2Weeks(-98, 5)),
  capacityDemoClient('takacs-eva', 'Takács Éva', 'kollegabor', -182, every2Weeks(-182, 5)),
  capacityDemoClient('lakatos-mark', 'Lakatos Márk', 'kollegabor', -210, every2Weeks(-210, 5), 'archivalt'),
  // Nagy Réka — 6 aktív, a kapacitása (6) betelt
  capacityDemoClient('pap-dora', 'Pap Dóra', 'nagyreka', -66, every2Weeks(-66, 4)),
  capacityDemoClient('juhasz-balint', 'Juhász Bálint', 'nagyreka', -49, every2Weeks(-49, 3)),
  capacityDemoClient('varga-lili', 'Varga Lili', 'nagyreka', -35, every2Weeks(-35, 2)),
  capacityDemoClient('meszaros-akos', 'Mészáros Ákos', 'nagyreka', -28, [-14, 3]),
  capacityDemoClient('simon-eszter', 'Simon Eszter', 'nagyreka', -14, [0]),
  capacityDemoClient('lukacs-gergo', 'Lukács Gergő', 'nagyreka', 9, []),
  capacityDemoClient('olah-krisztina', 'Oláh Krisztina', 'nagyreka', -112, every2Weeks(-112, 5)),
  capacityDemoClient('fodor-zoltan', 'Fodor Zoltán', 'nagyreka', -175, every2Weeks(-175, 5)),
  // Tóth Bence — 3 aktív, 2 utánkövetésben (egyiküknél csúszással), 1 lezárt
  capacityDemoClient('biro-marton', 'Bíró Márton', 'tothbence', -56, every2Weeks(-56, 3)),
  capacityDemoClient('szucs-anna', 'Szűcs Anna', 'tothbence', -28, [-14]),
  capacityDemoClient('hegedus-nora', 'Hegedűs Nóra', 'tothbence', -3, []),
  capacityDemoClient('vincze-gabor', 'Vincze Gábor', 'tothbence', -84, [-70, -56, -35, -21, -7]),
  capacityDemoClient('kozma-reka', 'Kozma Réka', 'tothbence', -126, every2Weeks(-126, 5)),
  capacityDemoClient('sipos-erno', 'Sipos Ernő', 'tothbence', -200, every2Weeks(-200, 5)),
]

export const initialClients: Client[] = [
  // a kapacitás-demó ügyfelei a tömb ELEJÉN: a SALES ügyféllistája fordított
  // (hozzáadási) sorrendben mutat, így a korábbi demó-ügyfelek maradnak felül
  ...capacityDemoClients,
  {
    id: 'peter',
    name: 'Péter',
    email: 'peter.demo@pelda.hu',
    phone: '+36 30 123 4567',
    paid: true,
    startTime: '2026-06-30T09:00',
    assignedGytId: 'kollegabor',
    demoConsultationDates: ['2026-07-14', '2026-07-28', '2026-08-11', '2026-08-25', '2026-09-08'],
    mode: 'utana',
    variables: { painLocation: 'also', proneOk: true, shoulderOk: true, kneePain: false, highBloodPressure: false },
    history: [
      { num: 1, video: codeLabel('S01') },
      { num: 2, video: codeLabel('S02') },
      { num: 3, video: codeLabel('S03') },
      { num: 4, video: codeLabel('S04') },
      { num: 5, video: codeLabel('S05') },
    ],
    bulkLevels: [
      { num: 6, video: codeLabel('S06') },
      { num: 7, video: codeLabel('S07') },
      { num: 8, video: null },
      { num: 9, video: null },
      { num: 10, video: null },
      { num: 11, video: null },
      { num: 12, video: null },
      { num: 13, video: null },
    ],
  },
  // keljfeljancsi-demó (2026.12.07., Marci kérésére: "csinálj olyan
  // ügyfelet, akinél van már 2 szintnyi lassú javulás, majd a 3. szint elején
  // romlás, utána javulás, hogy lássam a keljfeljancsit") — a checklistje a
  // ChecklistContext.tsx DEMO_SEED_GERGELY-ben; a GYT checklist-oldalán
  // látszanak a jelvényei
  {
    id: 'gergely',
    name: 'Rácz Gergely',
    email: 'racz.gergely@pelda.hu',
    phone: '+36 30 678 9012',
    paid: true,
    startTime: `${rel(-35)}T10:00`,
    assignedGytId: 'kollegabor',
    demoConsultationDates: [rel(-21), rel(-7)],
    mode: 'kozben',
    variables: DEFAULT_VARIABLES,
    levels: [
      { num: 1, state: 'lezart', video: codeLabel('S01') },
      { num: 2, state: 'lezart', video: codeLabel('S02') },
      { num: 3, state: 'nyitva' },
      { num: 4, state: 'zarolt' },
      { num: 5, state: 'zarolt' },
    ],
  },
  {
    id: 'gabor',
    name: 'Kovács Gábor',
    email: 'kovacs.gabor@pelda.hu',
    phone: '+36 30 234 5678',
    paid: true,
    startTime: '2026-08-04T14:00',
    assignedGytId: 'kollegabor',
    // a 3. alkalom 3 héttel a 2. után volt — a sáv 1 héttel kitolódik
    demoConsultationDates: ['2026-08-18', '2026-09-01', '2026-09-22', '2026-10-06', '2026-10-20'],
    mode: 'kozben',
    variables: { painLocation: 'felso', proneOk: true, shoulderOk: false, kneePain: false, highBloodPressure: false },
    levels: [
      { num: 1, state: 'lezart', video: codeLabel('S03'), note: 'csak az első 2 gyakorlat ebből a szintből.' },
      { num: 2, state: 'lezart', video: codeLabel('A01') },
      { num: 3, state: 'nyitva' },
      { num: 4, state: 'zarolt' },
      { num: 5, state: 'zarolt' },
    ],
  },
  {
    id: 'daniel',
    name: 'Varga Dániel',
    email: 'varga.daniel@pelda.hu',
    phone: '+36 30 345 6789',
    paid: false,
    startTime: '2026-08-25T11:00',
    assignedGytId: 'kollegabor',
    isNew: true,
    mode: 'kozben',
    variables: { painLocation: 'also', proneOk: true, shoulderOk: true, kneePain: false, highBloodPressure: false },
    levels: [
      { num: 1, state: 'nyitva' },
      { num: 2, state: 'zarolt' },
      { num: 3, state: 'zarolt' },
      { num: 4, state: 'zarolt' },
      { num: 5, state: 'zarolt' },
    ],
  },
  {
    id: 'nora',
    name: 'Fekete Nóra',
    email: 'fekete.nora@pelda.hu',
    phone: '+36 30 444 5566',
    paid: false,
    startTime: '2026-09-01T09:00',
    assignedGytId: 'kollegabor',
    isNew: true,
    mode: 'kozben',
    variables: { painLocation: 'also', proneOk: true, shoulderOk: true, kneePain: false, highBloodPressure: false },
    levels: [
      { num: 1, state: 'nyitva' },
      { num: 2, state: 'zarolt' },
      { num: 3, state: 'zarolt' },
      { num: 4, state: 'zarolt' },
      { num: 5, state: 'zarolt' },
    ],
  },
  // a SALES-oldali listából — MÉG NINCSENEK hozzárendelve egyik GYT-hez sem,
  // ezért egyik GYT "ügyfeleim" listájában sem jelennek meg (assignedGytId hiányzik)
  {
    id: 'eszter',
    name: 'Tóth Eszter',
    email: 'toth.eszter@pelda.hu',
    phone: '+36 30 456 7890',
    paid: false,
    startTime: '2026-09-01T10:00',
    variables: DEFAULT_VARIABLES,
  },
  {
    id: 'mate',
    name: 'Balogh Máté',
    email: 'balogh.mate@pelda.hu',
    phone: '+36 30 567 8901',
    paid: false,
    startTime: '2026-09-02T15:30',
    variables: DEFAULT_VARIABLES,
  },
]

/** a demóban a "Péter" teszt-fiókkal bejelentkezett ÜF mindig ő (ld. AppLayout.tsx
 * alapértelmezett userName-je és Gyakorlatok.tsx) — az ÜF-oldali "konzultációk"
 * lap ezzel szűri, mely foglalások tartoznak "hozzá". */
export const LOGGED_IN_UF_ID = 'peter'

const SELECTED_CLIENT_KEY = 'fyb-gyt-client'

/** csak a nyers, tárolt értéket adja vissza — a hívónak kell ellenőriznie a LIVE ügyfél-listával szemben (ld. useClients()), mert ez a lista futásidőben bővülhet. */
export function getSelectedClientId(): string | null {
  return localStorage.getItem(SELECTED_CLIENT_KEY)
}

export function setSelectedClientId(id: string) {
  localStorage.setItem(SELECTED_CLIENT_KEY, id)
}
