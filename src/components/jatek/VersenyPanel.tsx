import { useState } from 'react'
import { useJatek } from '../../context/JatekContext'
import { REKORD_NEVEK, type Rekordok } from '../../lib/jatek'
import JelvenyPajzs from './JelvenyPajzs'

// "verseny" fül (2026.12.04., Marci kérésére): önkéntes részvétel saját
// álnévvel; heti verseny (hétfőnként újraindul; a cím 2026.12.07-től
// "heti verseny", Marci kérésére), ahol az első 3 látszik
// (+ a saját helyezés); örök ranglista rekordonként külön listákkal, amin
// minden résztvevő szerepel. Csak teljesítmény látszik, tünetadat soha.
// Átrendezve (2026.12.04., Marci kérésére): minden rekord-kategória külön
// dobozban, a dobozon a kategória jelvényével; az első 5 név látszik, és ha
// az ügyfél nincs köztük, alattuk egy külön sorban a saját értéke és
// helyezése. A többi név nem látszik, nincs görgetés. A heti dobogó marad.
// A pontok csak dicsőséget érnek. Backend nincs: a többi résztvevő demó.

type Resztvevo = { alnev: string; heti: number; rekordok: Rekordok; sajat?: boolean }

const DEMO: Resztvevo[] = [
  { alnev: 'Gerincbajnok', heti: 142, rekordok: { leghosszabbSorozat: 46, legjobbHet: 168, legtobbTisztaEdzesEgyNap: 4, leghosszabbKingSorozat: 8, leghosszabbHeroSorozat: 21, osszesPont: 1890 } },
  { alnev: 'Egyenes Ede', heti: 128, rekordok: { leghosszabbSorozat: 31, legjobbHet: 151, legtobbTisztaEdzesEgyNap: 3, leghosszabbKingSorozat: 3, leghosszabbHeroSorozat: 12, osszesPont: 1342 } },
  { alnev: 'Csigolya Csaba', heti: 117, rekordok: { leghosszabbSorozat: 64, legjobbHet: 139, legtobbTisztaEdzesEgyNap: 3, leghosszabbKingSorozat: 11, leghosszabbHeroSorozat: 30, osszesPont: 2410 } },
  { alnev: 'Hajlíthatatlan', heti: 96, rekordok: { leghosszabbSorozat: 18, legjobbHet: 124, legtobbTisztaEdzesEgyNap: 5, leghosszabbKingSorozat: 4, leghosszabbHeroSorozat: 9, osszesPont: 760 } },
  { alnev: 'Reggeli Torna', heti: 88, rekordok: { leghosszabbSorozat: 27, legjobbHet: 117, legtobbTisztaEdzesEgyNap: 2, leghosszabbKingSorozat: 2, leghosszabbHeroSorozat: 6, osszesPont: 1105 } },
  { alnev: 'Laza Lumbál', heti: 71, rekordok: { leghosszabbSorozat: 12, legjobbHet: 98, legtobbTisztaEdzesEgyNap: 3, leghosszabbKingSorozat: 1, leghosszabbHeroSorozat: 4, osszesPont: 512 } },
  { alnev: 'Plank Panni', heti: 63, rekordok: { leghosszabbSorozat: 22, legjobbHet: 105, legtobbTisztaEdzesEgyNap: 2, leghosszabbKingSorozat: 5, leghosszabbHeroSorozat: 15, osszesPont: 874 } },
  { alnev: 'Ülőmunkás', heti: 42, rekordok: { leghosszabbSorozat: 9, legjobbHet: 77, legtobbTisztaEdzesEgyNap: 2, leghosszabbKingSorozat: 0, leghosszabbHeroSorozat: 2, osszesPont: 301 } },
  { alnev: 'Kitartó Kata', heti: 25, rekordok: { leghosszabbSorozat: 15, legjobbHet: 88, legtobbTisztaEdzesEgyNap: 2, leghosszabbKingSorozat: 0, leghosszabbHeroSorozat: 3, osszesPont: 455 } },
  { alnev: 'Újrakezdő', heti: -8, rekordok: { leghosszabbSorozat: 4, legjobbHet: 39, legtobbTisztaEdzesEgyNap: 1, leghosszabbKingSorozat: 0, leghosszabbHeroSorozat: 0, osszesPont: 96 } },
]

function rangsor<T>(lista: T[], ertek: (x: T) => number) {
  return [...lista].sort((a, b) => ertek(b) - ertek(a))
}

function Sor({ hely, r, ertek, egyseg }: { hely: number; r: Resztvevo; ertek: number; egyseg: string }) {
  return (
    <li className={`verseny-sor ${r.sajat ? 'is-sajat' : ''}`}>
      <span className="verseny-hely">{hely}.</span>
      <span className="verseny-nev">
        {r.alnev}
        {r.sajat && <span className="verseny-te"> (te)</span>}
      </span>
      <span className={`verseny-ertek ${ertek < 0 ? 'is-minusz' : ''}`}>
        {ertek} {egyseg}
      </span>
    </li>
  )
}

/** az első N, és ha a saját sor nincs köztük, alatta (kihagyás-jellel) a saját is, a helyezésével */
function Lista({ sorrend, ertek, egyseg, n }: { sorrend: Resztvevo[]; ertek: (r: Resztvevo) => number; egyseg: string; n: number }) {
  const sajatIdx = sorrend.findIndex((r) => r.sajat)
  return (
    <ol className="verseny-lista">
      {sorrend.slice(0, n).map((r, i) => (
        <Sor key={r.alnev} hely={i + 1} r={r} ertek={ertek(r)} egyseg={egyseg} />
      ))}
      {sajatIdx >= n && (
        <>
          <li className="verseny-kihagyas" aria-hidden="true">
            ⋯
          </li>
          <Sor hely={sajatIdx + 1} r={sorrend[sajatIdx]} ertek={ertek(sorrend[sajatIdx])} egyseg={egyseg} />
        </>
      )}
    </ol>
  )
}

function Csatlakozas({ alapNev, onKesz, megse }: { alapNev: string; onKesz: (alnev: string) => void; megse?: () => void }) {
  const [alnev, setAlnev] = useState(alapNev)
  const [hiba, setHiba] = useState('')
  function kuld() {
    const v = alnev.trim()
    if (v.length < 3) return setHiba('legalább 3 karakter legyen')
    if (v.length > 20) return setHiba('legfeljebb 20 karakter lehet')
    if (DEMO.some((d) => d.alnev.toLowerCase() === v.toLowerCase())) return setHiba('ez az álnév már foglalt')
    onKesz(v)
  }
  return (
    <div className="card-fyb card-fyb-accent">
      <h2 className="h6">{megse ? 'álnév módosítása' : 'csatlakozol a versenyhez?'}</h2>
      {!megse && (
        <p className="small" style={{ color: 'var(--color-text-muted)' }}>
          A versenyben a teljesítménypontjaiddal mérheted össze magad a többiekkel. A részvétel önkéntes, és a többiek csak az álnevedet és a
          teljesítménypontjaidat látják — a neved és a tüneteid adatai soha nem jelennek meg.
        </p>
      )}
      <label htmlFor="verseny-alnev" className="form-label">
        álnév
      </label>
      <div className="d-flex flex-wrap gap-2 align-items-start">
        <div style={{ flex: '1 1 14rem' }}>
          <input
            id="verseny-alnev"
            className={`form-control ${hiba ? 'is-invalid' : ''}`}
            value={alnev}
            maxLength={20}
            placeholder="SziaUram!"
            onChange={(e) => {
              setAlnev(e.target.value)
              setHiba('')
            }}
            onKeyDown={(e) => e.key === 'Enter' && kuld()}
            aria-describedby={hiba ? 'verseny-alnev-hiba' : undefined}
          />
          {hiba && (
            <div id="verseny-alnev-hiba" className="invalid-feedback d-block">
              {hiba}
            </div>
          )}
        </div>
        <button type="button" className="btn-fyb btn-fyb-primary" onClick={kuld}>
          {megse ? 'mentés' : 'csatlakozom'}
        </button>
        {megse && (
          <button type="button" className="btn-fyb btn-fyb-ghost" onClick={megse}>
            mégse
          </button>
        )}
      </div>
    </div>
  )
}

// serleg a dobogón (2026.12.07., Marci kérésére: "a heti versenyen legyen
// serleg ikon, arany az 1. ezüst a 2. és bronz a 3.-nak") — kitöltött
// kehely és talp, sötétebb körvonallal, hogy világos és sötét háttéren is
// kivehető legyen
function Serleg({ hely }: { hely: number }) {
  return (
    <svg className={`verseny-serleg verseny-serleg--${hely}`} width={hely === 1 ? 40 : 32} height={hely === 1 ? 40 : 32} viewBox="0 0 24 24" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path className="verseny-serleg-test" d="M8 4h8v5.2a4 4 0 0 1-8 0z M9.8 17h4.4v3.4H9.8z" />
      <path fill="none" d="M8 6.2H5.2a3 3 0 0 0 2.9 3.6 M16 6.2h2.8a3 3 0 0 1-2.9 3.6 M12 13.2v3.8 M8.6 20.4h6.8" />
    </svg>
  )
}

export default function VersenyPanel() {
  const { allapot, verseny, setVerseny } = useJatek()
  const [atnevez, setAtnevez] = useState(false)

  if (!verseny.resztvesz) return <Csatlakozas alapNev={verseny.alnev} onKesz={(alnev) => setVerseny({ resztvesz: true, alnev })} />

  const sajat: Resztvevo = { alnev: verseny.alnev, heti: allapot.hetiPont, rekordok: allapot.rekordok, sajat: true }
  const mind = [...DEMO, sajat]
  const heti = rangsor(mind, (r) => r.heti)
  const sajatHely = heti.findIndex((r) => r.sajat) + 1
  const dobogo = heti.slice(0, 3)

  return (
    <div className="verseny-panel">
      {atnevez ? (
        <div className="mb-3">
          <Csatlakozas
            alapNev={verseny.alnev}
            onKesz={(alnev) => {
              setVerseny({ resztvesz: true, alnev })
              setAtnevez(false)
            }}
            megse={() => setAtnevez(false)}
          />
        </div>
      ) : (
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <span>
            versenyzel, álneved: <strong>{verseny.alnev}</strong>
          </span>
          <span className="d-flex gap-3">
            <button type="button" className="btn btn-link p-0 small" onClick={() => setAtnevez(true)}>
              álnév módosítása
            </button>
            <button type="button" className="btn btn-link p-0 small" onClick={() => setVerseny({ ...verseny, resztvesz: false })}>
              kilépés a versenyből
            </button>
          </span>
        </div>
      )}

      <div className="card-fyb mb-3">
        <div className="d-flex align-items-baseline justify-content-between gap-2 mb-3">
          <h2 className="h6 mb-0">heti verseny</h2>
          <span className="small" style={{ color: 'var(--color-text-muted)' }}>
            hétfőnként újraindul
          </span>
        </div>
        <div className="verseny-dobogo" role="list">
          {[1, 0, 2].map((i) => {
            const r = dobogo[i]
            if (!r) return null
            return (
              <div key={r.alnev} role="listitem" className={`verseny-dobogo-hely verseny-dobogo-hely--${i + 1} ${r.sajat ? 'is-sajat' : ''}`}>
                <Serleg hely={i + 1} />
                <span className="verseny-dobogo-nev">
                  {r.alnev}
                  {r.sajat && ' (te)'}
                </span>
                <span className="verseny-dobogo-pont">{r.heti} pont</span>
                <span className="verseny-dobogo-oszlop">{i + 1}.</span>
              </div>
            )
          })}
        </div>
        <p className="verseny-sajat-hely mb-0">
          a te helyezésed: <strong>{sajatHely}.</strong> ({allapot.hetiPont} pont, {mind.length} versenyzőből)
        </p>
      </div>

      <h2 className="h6 mb-3">örök ranglista</h2>
      <div className="row g-3">
        {REKORD_NEVEK.map((rn) => (
          <div key={rn.kulcs} className="col-md-6 col-xl-4">
            <section className="card-fyb verseny-kategoria h-100" aria-labelledby={`verseny-kat-${rn.kulcs}`}>
              <div className="verseny-kategoria-fej">
                <JelvenyPajzs jelveny={{ track: 'teljesitmeny', ikon: rn.ikon, ertek: '', cim: rn.cim }} megvan size={40} />
                <h3 id={`verseny-kat-${rn.kulcs}`} className="verseny-kategoria-cim">
                  {rn.cim}
                </h3>
              </div>
              <Lista sorrend={rangsor(mind, (r) => r.rekordok[rn.kulcs])} ertek={(r) => r.rekordok[rn.kulcs]} egyseg={rn.egyseg} n={5} />
            </section>
          </div>
        ))}
      </div>
    </div>
  )
}
