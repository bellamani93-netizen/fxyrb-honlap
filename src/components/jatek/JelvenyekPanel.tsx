import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import JelvenyPajzs, { JatekIkonSvg } from './JelvenyPajzs'
import { REKORD_NEVEK, hetKezdete, type JatekAllapot, type Jelveny, type NapiPont } from '../../lib/jatek'

// "jelvényeim" (2026.12.04., Marci kérésére) — az eredményeim oldal 2. füle
// az ÜF-nél, és ugyanez (csak-olvasható) a GYT checklist-oldalán, a
// checklist alatt ("gyt ne kapjon értesítést, de lásson rá a
// mérföldkövekre").

function formatDatum(iso: string) {
  const [y, m, d] = iso.split('-')
  return `${y}.${m}.${d}.`
}

function napNev(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat'][new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
}

function elojel(n: number) {
  return n > 0 ? `+${n}` : String(n)
}

// Kategóriasorok (2026.12.07., Marci kérésére: "A jelvényeim-et kéne
// vizuálisan jobban rendszerezni. Most csak ott van egy kupacban minden, jó
// lenne kategóriánként sorokba rakni."): a két kártyán belül tematikus sorok,
// soronként a sor neve és a megszerzettek száma, mellette a jelvények. A
// kiválasztott jelvény leírása a saját sora alatt jelenik meg.
// Alacsonyabb sorok (2026.12.07., Marci: "a sorok legyenek kevésbé magasak …
// alattuk a dátum nem kell, csak, ha rákattint"): kisebb pajzs, rövid
// felirat, a még meg nem szerzetteknél vékony haladássáv; a dátum, a
// haladás száma és az "új!" a leírásban látszik.
type Kategoria = { kulcs: string; cim: string; illik: (id: string) => boolean; /** csak a megszerzettek vannak benne: a számláló "2×", nem "2/2" */ csakMegszerzett?: boolean }
const KATEGORIAK: Kategoria[] = [
  { kulcs: 'edzes', cim: 'edzés', illik: (id) => id === 'elso-edzes' || id.startsWith('tiszta-') },
  { kulcs: 'sorozat', cim: 'sorozatok', illik: (id) => id.startsWith('sorozat-') || id === 'tokeletes-het' },
  { kulcs: 'hero', cim: 'hero és king', illik: (id) => /^(hero|king)-/.test(id) },
  { kulcs: 'legend', cim: 'legend szint', illik: (id) => id.startsWith('legend-') },
  { kulcs: 'szint', cim: 'szintek és a cél', illik: (id) => id.startsWith('szint-') || id === 'program' },
  { kulcs: 'intenzitas', cim: 'intenzitás', illik: (id) => id === 'elso-javulas' || id.startsWith('int-') },
  { kulcs: 'idotartam', cim: 'időtartam', illik: (id) => id.startsWith('ido-') },
  { kulcs: 'tunetmentes', cim: 'tünetmentes napok', illik: (id) => id.startsWith('tm-') },
  // csak a megszerzett keljfeljancsik vannak a listában (2026.12.07.)
  { kulcs: 'keljfel', cim: 'keljfeljancsi', illik: (id) => id.startsWith('keljfel-'), csakMegszerzett: true },
]

function kategoriakra(jelvenyek: Jelveny[]) {
  const sorok = KATEGORIAK.map((k) => ({ ...k, jelvenyek: jelvenyek.filter((j) => k.illik(j.id)) })).filter((k) => k.jelvenyek.length > 0)
  const maradek = jelvenyek.filter((j) => !KATEGORIAK.some((k) => k.illik(j.id)))
  if (maradek.length) sorok.push({ kulcs: 'egyeb', cim: 'egyéb', illik: () => true, jelvenyek: maradek })
  return sorok
}

/** rövid felirat a sorban — a sor neve már elmondja a többit; a teljes cím
 * a leírásban, az ünneplésnél és a versenyben marad (2026.12.07., Marci:
 * "a feliratokat/ jelvénycímeket egyszerűsítsük") */
function rovidCim(j: Jelveny): string {
  const [elotag, szam] = [j.id.replace(/-[^-]*$/, ''), j.id.split('-').pop() ?? '']
  // feliratok Marci javítása szerint (2026.12.07.)
  switch (elotag) {
    case 'tiszta':
      return `${szam}/24`
    case 'sorozat':
      return `${szam} nap`
    case 'hero':
      return szam === '1' ? 'hero' : `${szam}× hero`
    case 'king':
      return szam === '1' ? 'első king' : `${szam}× king`
    case 'legend':
      return j.koronas ? `legend × ${szam}` : szam === '1' ? 'legend' : `${szam}. legend`
    case 'szint':
      return `${szam}. szint`
    case 'int':
    case 'ido':
      return `−${szam}%`
    case 'keljfel':
      return 'keljfeljancsi'
    case 'tm':
      return j.koronas ? 'tünetem elmúlt' : szam === '1' ? '1. tünetmentes' : `${szam} nap`
  }
  if (j.id === 'program') return 'a cél'
  return j.cim
}

function JelvenyGomb({ j, aktiv, uj, haladas, onClick }: { j: Jelveny; aktiv: boolean; uj: boolean; haladas: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`jelveny-elem ${aktiv ? 'is-active' : ''} ${uj ? 'is-uj' : ''}`} onClick={onClick} aria-expanded={aktiv} aria-label={`${j.cim}${j.datum ? '' : ', még nincs meg'}${uj ? ', új' : ''}`}>
      <JelvenyPajzs jelveny={j} megvan={!!j.datum} size={48} />
      <span className="jelveny-elem-cim" aria-hidden="true">
        {rovidCim(j)}
      </span>
      {haladas && j.halad && (
        <span className="jelveny-elem-halad-sav" aria-hidden="true">
          <span style={{ width: `${Math.min(100, (Math.max(0, j.halad.most) / j.halad.cel) * 100)}%` }} />
        </span>
      )}
    </button>
  )
}

// Kiválasztás (2026.12.07., Marci: "amikor rákattintok, akkor ne 2x legyen
// látható a jelvény egymás alatt, hanem az eredeti nőjön meg 20%-ot, és
// kapcsolódjon hozzá a szövegdoboz"): a kiválasztott csempe pajzsa 20%-kal
// nagyobb, a csempe és az alatta lévő leírás-doboz egy színű, egy "híd" köti
// össze őket. Ha a csempe kigörgetődik a sorból, a híd eltűnik.
// Egy kategória = egy sor, telefonon is (2026.12.07., Marci: "telefon
// módban is marad az egy fajta = 1 sor elv, és oldalra seperve lehet
// hozzáférni a többihez"): a sor nem törik, oldalra görgethető (húzással);
// egérrel a széleken nyilak segítenek, a szélek elhalványulása jelzi, hogy
// van még jelvény. Induláskor a sor úgy áll, hogy a következő megszerezhető
// jelvény látsszon.
function KategoriaSor({ cim, jelvenyek, ujak, kivalasztott, valaszt, nevMegszolitas, csakMegszerzett }: { cim: string; jelvenyek: Jelveny[]; csakMegszerzett?: boolean; ujak: Set<string>; kivalasztott: string | null; valaszt: (id: string | null) => void; nevMegszolitas: 'te' | 'o' }) {
  const sorRef = useRef<HTMLDivElement>(null)
  const reszletRef = useRef<HTMLDivElement>(null)
  const [szel, setSzel] = useState({ bal: false, jobb: false })
  // a kiválasztott csempe és a leírás-doboz közti "híd" helye (a dobozhoz képest)
  const [kapocs, setKapocs] = useState<{ left: number; width: number; top: number; height: number } | null>(null)
  const kivRef = useRef(kivalasztott)
  kivRef.current = kivalasztott
  const megszerzett = jelvenyek.filter((j) => j.datum).length
  const kiv = jelvenyek.find((j) => j.id === kivalasztott)
  // a GYT csak a nem tegező leírást látja (a többi az ügyfélnek szól)
  const leirassal = !!kiv && (nevMegszolitas === 'te' || !!kiv.semleges)

  function frissit() {
    const el = sorRef.current
    if (!el) return
    setSzel({ bal: el.scrollLeft > 2, jobb: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 })
    meriKapocs()
  }
  function meriKapocs() {
    const sor = sorRef.current
    const doboz = reszletRef.current
    const i = jelvenyek.findIndex((j) => j.id === kivRef.current)
    const csempe = sor && i >= 0 ? (sor.children[i] as HTMLElement | undefined) : undefined
    if (!sor || !doboz || !csempe) return setKapocs(null)
    const s = sor.getBoundingClientRect()
    const c = csempe.getBoundingClientRect()
    const d = doboz.getBoundingClientRect()
    // ha a csempe kigörgetett a sorból, nincs híd
    const bal = Math.max(c.left, s.left)
    const jobb = Math.min(c.right, s.right)
    if (jobb - bal < c.width * 0.5) return setKapocs(null)
    setKapocs({ left: bal - d.left, width: jobb - bal, top: c.bottom - d.top - 1, height: d.top - c.bottom + 2 })
  }
  useLayoutEffect(() => {
    meriKapocs()
  }, [kivalasztott]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = sorRef.current
    if (!el) return
    const kov = Array.from(el.children)[jelvenyek.findIndex((j) => !j.datum)] as HTMLElement | undefined
    if (kov && kov.offsetLeft + kov.offsetWidth > el.clientWidth) el.scrollLeft = kov.offsetLeft - el.clientWidth + kov.offsetWidth * 1.5
    frissit()
    const ro = new ResizeObserver(() => frissit())
    ro.observe(el)
    return () => ro.disconnect()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const lapoz = (irany: 1 | -1) => sorRef.current?.scrollBy({ left: irany * sorRef.current.clientWidth * 0.8, behavior: 'smooth' })

  return (
    <div className="jelveny-kategoria">
      <div className="jelveny-kategoria-fej">
        <h3 className="jelveny-kategoria-cim">{cim}</h3>
        <span className="jelveny-kategoria-db">
          {csakMegszerzett ? `${megszerzett}×` : `${megszerzett}/${jelvenyek.length}`}
        </span>
      </div>
      <div className={`jelveny-sor-keret ${szel.bal ? 'van-bal' : ''} ${szel.jobb ? 'van-jobb' : ''}`}>
        {szel.bal && (
          <button type="button" className="jelveny-sor-nyil is-bal" onClick={() => lapoz(-1)} aria-label={`${cim}: korábbi jelvények`}>
            ‹
          </button>
        )}
        <div ref={sorRef} className="jelveny-sor" onScroll={frissit}>
          {jelvenyek.map((j, i) => (
            <JelvenyGomb
              key={j.id}
              j={j}
              aktiv={kivalasztott === j.id}
              uj={ujak.has(j.id)}
              // haladássáv csak a lépcső következő tagján (a többin ugyanaz lenne)
              haladas={!j.datum && (!j.sor || !jelvenyek.slice(0, i).some((k) => k.sor === j.sor && !k.datum))}
              onClick={() => valaszt(kivalasztott === j.id ? null : j.id)}
            />
          ))}
        </div>
        {szel.jobb && (
          <button type="button" className="jelveny-sor-nyil is-jobb" onClick={() => lapoz(1)} aria-label={`${cim}: további jelvények`}>
            ›
          </button>
        )}
      </div>
      {kiv && (
        <div ref={reszletRef} className="jelveny-reszlet" role="status">
          {kapocs && <span className="jelveny-reszlet-kapocs" style={kapocs} aria-hidden="true" />}
          <div>
            <div className="fw-bold">
              {kiv.cim}
              {ujak.has(kiv.id) && <span className="jelveny-reszlet-uj"> új!</span>}
            </div>
            <div className="small" style={{ color: 'var(--color-text-muted)' }}>
              {leirassal ? kiv.leiras : ''}
              {kiv.datum
                ? `${leirassal ? ' — ' : ''}megszerezve: ${formatDatum(kiv.datum)}`
                : kiv.halad
                  ? `${leirassal ? ' — ' : ''}jelenleg ${Math.max(0, kiv.halad.most)}${kiv.halad.egyseg ?? ''}/${kiv.halad.cel}${kiv.halad.egyseg ?? ''}`
                  : `${leirassal ? ' — ' : ''}még nincs meg`}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function JelvenyRacs({ cim, jelvenyek, ujak, nevMegszolitas }: { cim: string; jelvenyek: Jelveny[]; ujak: Set<string>; nevMegszolitas: 'te' | 'o' }) {
  const [kivalasztott, setKivalasztott] = useState<string | null>(null)
  const megszerzett = jelvenyek.filter((j) => j.datum).length
  return (
    <div className="card-fyb mb-3">
      <div className="d-flex align-items-baseline justify-content-between gap-2 mb-2">
        <h2 className="h6 mb-0">{cim}</h2>
        <span className="small" style={{ color: 'var(--color-text-muted)' }}>
          {megszerzett}/{jelvenyek.length} megszerezve
        </span>
      </div>
      {kategoriakra(jelvenyek).map((k) => (
        <KategoriaSor key={k.kulcs} cim={k.cim} csakMegszerzett={k.csakMegszerzett} jelvenyek={k.jelvenyek} ujak={ujak} kivalasztott={kivalasztott} valaszt={setKivalasztott} nevMegszolitas={nevMegszolitas} />
      ))}
    </div>
  )
}

function HetiPontok({ napok, ma }: { napok: NapiPont[]; ma: string }) {
  const het = hetKezdete(ma)
  const ezAHet = napok.filter((n) => n.date >= het && n.date <= ma).reverse()
  if (ezAHet.length === 0) return <p className="small mb-0" style={{ color: 'var(--color-text-muted)' }}>ezen a héten még nincs rögzített nap.</p>
  return (
    <ul className="jatek-napok">
      {ezAHet.map((n) => (
        <li key={n.date}>
          <span className="jatek-napok-nap">{n.date === ma ? 'ma' : napNev(n.date)}</span>
          <span className="jatek-napok-reszlet">
            {n.kitoltes !== 0 && <span>kitöltés {elojel(n.kitoltes)}</span>}
            <span className={n.edzes < 0 ? 'is-minusz' : ''}>edzés {elojel(n.edzes)}</span>
            <span className={n.nemHajolas < 0 ? 'is-minusz' : ''}>nem hajolás {elojel(n.nemHajolas)}
              {n.kiemelt && ` (${n.kiemelt})`}
            </span>
            {/* a bónusz csak az összes pontba számít, a heti pontba nem (2026.12.07.) */}
            {n.bonusz !== 0 && <span className="is-bonusz">bónusz {elojel(n.bonusz)} (az összes pontba)</span>}
          </span>
          <span className={`jatek-napok-osszes ${n.osszes - n.bonusz < 0 ? 'is-minusz' : ''}`}>{elojel(n.osszes - n.bonusz)}</span>
        </li>
      ))}
    </ul>
  )
}

export default function JelvenyekPanel({ allapot, ujak = new Set(), nezo = 'uf' }: { allapot: JatekAllapot; ujak?: Set<string>; nezo?: 'uf' | 'gyt' }) {
  const ma = new Date().toISOString().slice(0, 10)
  const teljesitmeny = allapot.jelvenyek.filter((j) => j.track === 'teljesitmeny')
  const tunet = allapot.jelvenyek.filter((j) => j.track === 'tunet')
  const te = nezo === 'uf'
  return (
    <div className="jatek-panel">
      <div className="jatek-osszegzo mb-3">
        <div className="jatek-stat">
          <span className="jatek-stat-cimke">heti pont</span>
          <span className={`jatek-stat-ertek ${allapot.hetiPont < 0 ? 'is-minusz' : ''}`}>{allapot.hetiPont}</span>
        </div>
        <div className="jatek-stat">
          <span className="jatek-stat-cimke">összes pont</span>
          <span className={`jatek-stat-ertek ${allapot.osszesPont < 0 ? 'is-minusz' : ''}`}>{allapot.osszesPont}</span>
        </div>
        <div className="jatek-stat jatek-stat--sorozat">
          <span className="jatek-stat-cimke">sorozat</span>
          <span className="jatek-stat-ertek">
            <JatekIkonSvg ikon="lang" size={22} />
            {allapot.sorozat} nap
          </span>
        </div>
      </div>

      <JelvenyRacs cim="teljesítmény" jelvenyek={teljesitmeny} ujak={ujak} nevMegszolitas={te ? 'te' : 'o'} />
      <JelvenyRacs cim="tünetek" jelvenyek={tunet} ujak={ujak} nevMegszolitas={te ? 'te' : 'o'} />

      <div className="row g-3">
        <div className="col-md-6">
          <div className="card-fyb h-100">
            <h2 className="h6 mb-3">{te ? 'pontjaid a héten' : 'pontok a héten'}</h2>
            <HetiPontok napok={allapot.napok} ma={ma} />
          </div>
        </div>
        <div className="col-md-6">
          <div className="card-fyb h-100">
            <h2 className="h6 mb-3">{te ? 'rekordjaim' : 'rekordjai'}</h2>
            <ul className="jatek-rekordok">
              {REKORD_NEVEK.map((r) => (
                <li key={r.kulcs}>
                  <span>{r.cim}</span>
                  <span className="fw-bold">
                    {allapot.rekordok[r.kulcs]} {r.egyseg}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
