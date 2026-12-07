import { useJatek } from '../../context/JatekContext'
import { useClients } from '../../context/ClientsContext'
import { LOGGED_IN_UF_ID } from '../../data/initialClients'
import { EXERCISES, suggestedSequence } from '../../data/tornaSzintek'
import { programVegeUzenet, szintlepesUzenet } from '../../data/szintUzenetek'
import { EGYUTTMUKODES_SZINTEK, SZINT_NAP, type SzintAllapot } from '../../lib/jatek'
import { JatekIkonSvg } from './JelvenyPajzs'

// "idővonal" fül (2026.12.07., Marci kérésére: "Az a cél, hogy végig a 12
// szinten keresztül, vagyis a 10 hét együttműködés és a 14 hét utánkövetés
// alatt végig motiváltan tartsuk" … "legyen egy idővonal, ahol követni is
// tudja"). A program szintjei sorban, két szakaszra bontva (együttműködés /
// utánkövetés): a lezárt szintek számai és legend-jelölése, az aktuális szint
// haladása és legend-esélye, a jövőbeli szintek várható időpontja, a végén a
// cél. A szintlépéskor kapott gratuláló üzenet itt is visszaolvasható.
// A jövőbeli szintek gyakorlatát nem áruljuk el előre.
// A program mindenkinél 12 szint; ha az ügyfél tornaszint-sorrendje 13
// szintes, a 13. szint külön "extra" szakaszként a cél után jelenik meg
// (Marci, 2026.12.07.).

function formatDatum(iso: string) {
  const [y, m, d] = iso.split('-')
  return `${y}.${m}.${d}.`
}

function SzintElem({ sz, gyakorlat, szintekSzama }: { sz: SzintAllapot; gyakorlat?: string; szintekSzama: number }) {
  const jovo = sz.allapot === 'jovo'
  return (
    <li className={`idovonal-elem is-${sz.allapot}`} aria-current={sz.allapot === 'aktualis' ? 'step' : undefined}>
      <span className="idovonal-jel" aria-hidden="true">
        {sz.allapot === 'kesz' ? <JatekIkonSvg ikon="pipa" size={16} strokeWidth={2.6} /> : sz.szint}
      </span>
      <div className="idovonal-tartalom">
        <div className="idovonal-fej">
          <h3 className="idovonal-cim">
            {sz.szint}. szint
            {gyakorlat && !jovo && <span className="idovonal-gyakorlat"> · {gyakorlat}</span>}
          </h3>
          {sz.legend && (
            <span className="idovonal-legend">
              <JatekIkonSvg ikon="gyemant" size={14} /> legend
            </span>
          )}
          {sz.allapot === 'aktualis' && <span className="idovonal-most">most itt tartasz</span>}
        </div>
        <div className="idovonal-datum">
          {jovo ? 'várható: ' : ''}
          {formatDatum(sz.kezdet)} – {formatDatum(sz.veg)}
        </div>

        {sz.allapot === 'aktualis' && (
          <>
            <div className="idovonal-halad" role="progressbar" aria-valuemin={0} aria-valuemax={SZINT_NAP} aria-valuenow={Math.min(sz.nap, SZINT_NAP)} aria-label="a szint napjai">
              <span style={{ width: `${(Math.min(sz.nap, SZINT_NAP) / SZINT_NAP) * 100}%` }} />
            </div>
            <ul className="idovonal-szamok">
              <li>
                <strong>{Math.min(sz.nap, SZINT_NAP)}.</strong> nap a {SZINT_NAP}-ből
              </li>
              <li>
                edzésnap: <strong>{sz.edzesnap}</strong>
              </li>
              <li>
                pont: <strong>{sz.pont}</strong>
              </li>
            </ul>
            {sz.legendHalad && !sz.legend && (
              <p className="idovonal-legend-esely">
                <JatekIkonSvg ikon="gyemant" size={14} />{' '}
                {sz.legendHalad.elveszett
                  ? 'Ezen a szinten már nem lesz legend: a következő szinten újra próbálhatod.'
                  : `legend szint: ${sz.legendHalad.most}/${SZINT_NAP} hero nap. Ha a szint minden napja hero nap, legend szint lesz.`}
              </p>
            )}
          </>
        )}

        {sz.allapot === 'kesz' && (
          <ul className="idovonal-szamok">
            <li>
              edzésnap: <strong>
                {sz.edzesnap}/{sz.nap}
              </strong>
            </li>
            <li>
              tünet nélküli edzés: <strong>{sz.tisztaEdzes}</strong>
            </li>
            <li>
              nem hajolás: <strong>{sz.atlagNemHajolas === null ? '–' : `${sz.atlagNemHajolas}%`}</strong>
            </li>
            <li>
              pont: <strong>{sz.pont}</strong>
            </li>
            <li>
              jelvény: <strong>{sz.jelvenyDb}</strong>
            </li>
          </ul>
        )}

        {!jovo && sz.szint > 1 && (
          <details className="idovonal-uzenet">
            <summary>a szintlépéskor kapott üzenet</summary>
            <p>{szintlepesUzenet(sz.szint, szintekSzama)}</p>
          </details>
        )}
      </div>
    </li>
  )
}

export default function IdovonalPanel() {
  const { allapot, szintekSzama } = useJatek()
  const { clients } = useClients()
  const client = clients.find((c) => c.id === LOGGED_IN_UF_ID)
  const sorrend = client ? suggestedSequence(client.variables) : []
  const szintek = allapot.szintek
  const aktualis = szintek.find((sz) => sz.allapot === 'aktualis')
  const elso = szintek[0]
  const osszHet = szintekSzama * 2
  const ma = new Date().toISOString().slice(0, 10)
  const elteltNap = elso && elso.allapot !== 'jovo' ? Math.min(szintekSzama * SZINT_NAP, Math.round((Date.parse(ma) - Date.parse(elso.kezdet)) / 86400000) + 1) : 0
  const het = Math.min(osszHet, Math.max(1, Math.ceil(elteltNap / 7)))
  const program = allapot.jelvenyek.find((j) => j.id === 'program')
  const utolso = szintek.filter((sz) => sz.szakasz !== 'extra').pop()
  const legendDb = szintek.filter((sz) => sz.legend).length

  const szakaszok: { kulcs: SzintAllapot['szakasz']; cim: string; leiras: string }[] = [
    { kulcs: 'egyuttmukodes', cim: 'együttműködés', leiras: `1–${EGYUTTMUKODES_SZINTEK}. szint · ${EGYUTTMUKODES_SZINTEK * 2} hét, konzultációkkal` },
    { kulcs: 'utankovetes', cim: 'utánkövetés', leiras: `${EGYUTTMUKODES_SZINTEK + 1}–${szintekSzama}. szint · ${(szintekSzama - EGYUTTMUKODES_SZINTEK) * 2} hét, önállóan` },
    ...(szintek.some((sz) => sz.szakasz === 'extra') ? [{ kulcs: 'extra' as const, cim: 'extra', leiras: 'a program után, ráadásként' }] : []),
  ]

  return (
    <div className="idovonal-panel">
      <div className="card-fyb mb-3">
        <div className="d-flex flex-wrap align-items-baseline justify-content-between gap-2">
          <h2 className="h6 mb-0">a programod</h2>
          {aktualis && (
            <span className="small" style={{ color: 'var(--color-text-muted)' }}>
              {aktualis.szakasz === 'egyuttmukodes' ? 'együttműködés' : aktualis.szakasz === 'utankovetes' ? 'utánkövetés' : 'extra szint'}
            </span>
          )}
        </div>
        <div className="idovonal-osszegzo">
          <div>
            <span className="jatek-stat-cimke">szint</span>
            <span className="idovonal-nagy">{aktualis?.szakasz === 'extra' ? 'extra' : `${aktualis?.szint ?? szintekSzama}/${szintekSzama}`}</span>
          </div>
          <div>
            <span className="jatek-stat-cimke">hét</span>
            <span className="idovonal-nagy">
              {het}/{osszHet}
            </span>
          </div>
          <div>
            <span className="jatek-stat-cimke">legend szint</span>
            <span className="idovonal-nagy">{legendDb}</span>
          </div>
        </div>
        <div className="idovonal-halad idovonal-halad--program" role="progressbar" aria-valuemin={0} aria-valuemax={szintekSzama * SZINT_NAP} aria-valuenow={elteltNap} aria-label="a program haladása">
          <span style={{ width: `${Math.min(100, (elteltNap / (szintekSzama * SZINT_NAP)) * 100)}%` }} />
          <i style={{ left: `${(EGYUTTMUKODES_SZINTEK / szintekSzama) * 100}%` }} title="az együttműködés vége" />
        </div>
      </div>

      {szakaszok.map((szk) => (
        <section key={szk.kulcs} className="card-fyb mb-3" aria-labelledby={`idovonal-${szk.kulcs}`}>
          <div className="idovonal-szakasz-fej">
            <h2 id={`idovonal-${szk.kulcs}`} className="h6 mb-0">
              {szk.cim}
            </h2>
            <span className="small" style={{ color: 'var(--color-text-muted)' }}>
              {szk.leiras}
            </span>
          </div>
          <ol className="idovonal">
            {szintek
              .filter((sz) => sz.szakasz === szk.kulcs)
              .map((sz) => (
                <SzintElem key={sz.szint} sz={sz} gyakorlat={sorrend[sz.szint - 1] ? EXERCISES[sorrend[sz.szint - 1]].name : undefined} szintekSzama={szintekSzama} />
              ))}
            {szk.kulcs === 'utankovetes' && utolso && (
              <li className={`idovonal-elem idovonal-cel ${program?.datum ? 'is-kesz' : 'is-jovo'}`}>
                <span className="idovonal-jel" aria-hidden="true">
                  <JatekIkonSvg ikon="trofea" size={16} />
                </span>
                <div className="idovonal-tartalom">
                  <h3 className="idovonal-cim">cél: a program vége</h3>
                  <div className="idovonal-datum">{program?.datum ? `teljesítve: ${formatDatum(program.datum)}` : `várható: ${formatDatum(utolso.veg)}`}</div>
                  {program?.datum && <p className="idovonal-uzenet-szoveg">{programVegeUzenet(szintekSzama)}</p>}
                </div>
              </li>
            )}
          </ol>
        </section>
      ))}
    </div>
  )
}
