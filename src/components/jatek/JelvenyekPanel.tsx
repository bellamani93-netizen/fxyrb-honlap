import { useState } from 'react'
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
// lépcsős sorozatok még rejtett tagjait a sor végén egy "+N további" csempe
// nyitja ki; a kiválasztott jelvény leírása a saját sora alatt jelenik meg.
type Kategoria = { kulcs: string; cim: string; illik: (id: string) => boolean }
const KATEGORIAK: Kategoria[] = [
  { kulcs: 'edzes', cim: 'edzés', illik: (id) => id === 'elso-edzes' || id.startsWith('tiszta-') },
  { kulcs: 'sorozat', cim: 'sorozatok', illik: (id) => id.startsWith('sorozat-') || id === 'tokeletes-het' },
  { kulcs: 'hero', cim: 'hero és king', illik: (id) => /^(hero|king)-/.test(id) },
  { kulcs: 'legend', cim: 'legend szint', illik: (id) => id.startsWith('legend-') },
  { kulcs: 'szint', cim: 'szintek és a cél', illik: (id) => id.startsWith('szint-') || id === 'program' },
  { kulcs: 'intenzitas', cim: 'intenzitás', illik: (id) => id === 'elso-javulas' || id.startsWith('int-') },
  { kulcs: 'idotartam', cim: 'időtartam', illik: (id) => id.startsWith('ido-') },
  { kulcs: 'tunetmentes', cim: 'tünetmentes napok', illik: (id) => id.startsWith('tm-') },
]

function kategoriakra(jelvenyek: Jelveny[]) {
  const sorok = KATEGORIAK.map((k) => ({ ...k, jelvenyek: jelvenyek.filter((j) => k.illik(j.id)) })).filter((k) => k.jelvenyek.length > 0)
  const maradek = jelvenyek.filter((j) => !KATEGORIAK.some((k) => k.illik(j.id)))
  if (maradek.length) sorok.push({ kulcs: 'egyeb', cim: 'egyéb', illik: () => true, jelvenyek: maradek })
  return sorok
}

function JelvenyGomb({ j, aktiv, uj, onClick }: { j: Jelveny; aktiv: boolean; uj: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`jelveny-elem ${aktiv ? 'is-active' : ''} ${uj ? 'is-uj' : ''}`} onClick={onClick} aria-expanded={aktiv}>
      <JelvenyPajzs jelveny={j} megvan={!!j.datum} size={56} />
      <span className="jelveny-elem-cim">{j.cim}</span>
      {j.datum ? (
        <span className="jelveny-elem-sub">{uj ? 'új!' : formatDatum(j.datum)}</span>
      ) : j.halad ? (
        <span className="jelveny-elem-halad" aria-label={`haladás: ${Math.max(0, j.halad.most)}${j.halad.egyseg ?? ''} / ${j.halad.cel}${j.halad.egyseg ?? ''}`}>
          <span className="jelveny-elem-halad-sav">
            <span style={{ width: `${Math.min(100, (Math.max(0, j.halad.most) / j.halad.cel) * 100)}%` }} />
          </span>
          <span className="jelveny-elem-sub">
            {Math.max(0, j.halad.most)}
            {j.halad.egyseg}/{j.halad.cel}
            {j.halad.egyseg}
          </span>
        </span>
      ) : (
        <span className="jelveny-elem-sub">még nincs meg</span>
      )}
    </button>
  )
}

function KategoriaSor({ cim, jelvenyek, ujak, kivalasztott, valaszt, nevMegszolitas }: { cim: string; jelvenyek: Jelveny[]; ujak: Set<string>; kivalasztott: string | null; valaszt: (id: string | null) => void; nevMegszolitas: 'te' | 'o' }) {
  const [mind, setMind] = useState(false)
  const megszerzett = jelvenyek.filter((j) => j.datum).length
  // lépcsős sorozatból alapból csak a megszerzettek és a következő látszik
  const latszo = jelvenyek.filter((j, i) => {
    if (mind || j.datum || !j.sor) return true
    return !jelvenyek.slice(0, i).some((k) => k.sor === j.sor && !k.datum)
  })
  const rejtett = jelvenyek.length - latszo.length
  const kiv = jelvenyek.find((j) => j.id === kivalasztott)
  return (
    <div className="jelveny-kategoria">
      <div className="jelveny-kategoria-fej">
        <h3 className="jelveny-kategoria-cim">{cim}</h3>
        <span className="jelveny-kategoria-db">
          {megszerzett}/{jelvenyek.length}
        </span>
      </div>
      <div className="jelveny-racs">
        {latszo.map((j) => (
          <JelvenyGomb key={j.id} j={j} aktiv={kivalasztott === j.id} uj={ujak.has(j.id)} onClick={() => valaszt(kivalasztott === j.id ? null : j.id)} />
        ))}
        {(rejtett > 0 || mind) && (
          <button type="button" className="jelveny-elem jelveny-tobb" onClick={() => setMind(!mind)} aria-expanded={mind} aria-label={mind ? `kevesebb mutatása: ${cim}` : `további ${rejtett} jelvény mutatása: ${cim}`}>
            <span className="jelveny-tobb-szam" aria-hidden="true">{mind ? '−' : `+${rejtett}`}</span>
            <span className="jelveny-elem-sub" aria-hidden="true">{mind ? 'kevesebb' : 'további'}</span>
          </button>
        )}
      </div>
      {kiv && (
        <div className="jelveny-reszlet" role="status">
          <JelvenyPajzs jelveny={kiv} megvan={!!kiv.datum} size={44} />
          <div>
            <div className="fw-bold">{kiv.cim}</div>
            <div className="small" style={{ color: 'var(--color-text-muted)' }}>
              {nevMegszolitas === 'te' ? kiv.leiras : ''}
              {kiv.datum ? `${nevMegszolitas === 'te' ? ' — ' : 'megszerezve: '}${formatDatum(kiv.datum)}` : kiv.halad ? `${nevMegszolitas === 'te' ? ' — ' : ''}jelenleg ${Math.max(0, kiv.halad.most)}${kiv.halad.egyseg ?? ''}/${kiv.halad.cel}${kiv.halad.egyseg ?? ''}` : nevMegszolitas === 'te' ? '' : 'még nincs meg'}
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
        <KategoriaSor key={k.kulcs} cim={k.cim} jelvenyek={k.jelvenyek} ujak={ujak} kivalasztott={kivalasztott} valaszt={setKivalasztott} nevMegszolitas={nevMegszolitas} />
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
            {n.bonusz !== 0 && <span className="is-bonusz">bónusz {elojel(n.bonusz)}</span>}
          </span>
          <span className={`jatek-napok-osszes ${n.osszes < 0 ? 'is-minusz' : ''}`}>{elojel(n.osszes)}</span>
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
