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

function JelvenyRacs({ cim, jelvenyek, ujak, nevMegszolitas }: { cim: string; jelvenyek: Jelveny[]; ujak: Set<string>; nevMegszolitas: 'te' | 'o' }) {
  const [kivalasztott, setKivalasztott] = useState<string | null>(null)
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
    <div className="card-fyb mb-3">
      <div className="d-flex align-items-baseline justify-content-between gap-2 mb-3">
        <h2 className="h6 mb-0">{cim}</h2>
        <span className="small" style={{ color: 'var(--color-text-muted)' }}>
          {megszerzett}/{jelvenyek.length} megszerezve
        </span>
      </div>
      <div className="jelveny-racs">
        {latszo.map((j) => (
          <button
            key={j.id}
            type="button"
            className={`jelveny-elem ${kivalasztott === j.id ? 'is-active' : ''} ${ujak.has(j.id) ? 'is-uj' : ''}`}
            onClick={() => setKivalasztott(kivalasztott === j.id ? null : j.id)}
            aria-expanded={kivalasztott === j.id}
          >
            <JelvenyPajzs jelveny={j} megvan={!!j.datum} size={56} />
            <span className="jelveny-elem-cim">{j.cim}</span>
            {j.datum ? (
              <span className="jelveny-elem-sub">{ujak.has(j.id) ? 'új!' : formatDatum(j.datum)}</span>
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
        ))}
      </div>
      {(rejtett > 0 || mind) && (
        <button type="button" className="btn btn-link p-0 small mt-2" onClick={() => setMind(!mind)} aria-expanded={mind}>
          {mind ? 'kevesebb mutatása' : `további jelvények mutatása (${rejtett})`}
        </button>
      )}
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
