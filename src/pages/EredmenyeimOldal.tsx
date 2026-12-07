import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Eredmenyeim from './Eredmenyeim'
import JelvenyekPanel from '../components/jatek/JelvenyekPanel'
import VersenyPanel from '../components/jatek/VersenyPanel'
import IdovonalPanel from '../components/jatek/IdovonalPanel'
import { useJatek } from '../context/JatekContext'

// Az ÜF "eredményeim" oldala fülekkel (2026.12.04., Marci kérésére: a játék
// "az eredményeim oldal része legyen", fülekre bontva):
// 1. állapotfelmérő — a korábbi eredménylap, változatlanul;
// 2. jelvényeim — pontok, jelvények, heti pontok, rekordok;
// 3. idővonal — a program 12 szintje (2026.12.07., Marci kérésére);
// 4. verseny — önkéntes, álnévvel.
// A fül az URL-ben (?ful=…) van, így a menüpont új jelvénynél egyenesen a
// jelvényeim fülre visz, és a vissza-gomb is a megfelelő fülre lép.

type Ful = 'allapot' | 'jelvenyek' | 'idovonal' | 'verseny'
const FULEK: { kulcs: Ful; cim: string }[] = [
  { kulcs: 'allapot', cim: 'állapotfelmérő' },
  { kulcs: 'jelvenyek', cim: 'jelvényeim' },
  { kulcs: 'idovonal', cim: 'idővonal' },
  { kulcs: 'verseny', cim: 'verseny' },
]

/** a fül megnyitásakor eltűnik a menü-pötty; az épp új jelvények "új!"
 * jelölése a megnyitáskori pillanatképből jön, így a fül elhagyásáig látszik */
function JelvenyekFul() {
  const { allapot, ujJelvenyek, megnyitva, megnezve } = useJatek()
  const [kiemelt] = useState(() => new Set(ujJelvenyek))
  useEffect(() => {
    megnyitva()
    megnezve()
  }, [megnyitva, megnezve])
  return <JelvenyekPanel allapot={allapot} ujak={kiemelt} />
}

export default function EredmenyeimOldal() {
  const [params, setParams] = useSearchParams()
  const ful: Ful = FULEK.some((f) => f.kulcs === params.get('ful')) ? (params.get('ful') as Ful) : 'allapot'
  const { nemLatott } = useJatek()

  const fulSor = (
    <div className="eredmeny-fulek auth-tabs mb-3" role="tablist" aria-label="eredményeim nézetei">
      {FULEK.map((f) => (
        <button
          key={f.kulcs}
          type="button"
          role="tab"
          aria-selected={ful === f.kulcs}
          className={`auth-tab ${ful === f.kulcs ? 'active' : ''}`}
          onClick={() => setParams(f.kulcs === 'allapot' ? {} : { ful: f.kulcs })}
        >
          {f.cim}
          {f.kulcs === 'jelvenyek' && nemLatott > 0 && ful !== 'jelvenyek' && <span className="nav-badge-dot ms-2">{nemLatott}</span>}
        </button>
      ))}
    </div>
  )

  if (ful === 'allapot') return <Eredmenyeim onboarding fulek={fulSor} />

  return (
    <section className="py-3 py-lg-3">
      <div className="container-fluid eredmeny-page-container">
        {fulSor}
        {ful === 'jelvenyek' ? <JelvenyekFul /> : ful === 'idovonal' ? <IdovonalPanel /> : <VersenyPanel />}
      </div>
    </section>
  )
}
