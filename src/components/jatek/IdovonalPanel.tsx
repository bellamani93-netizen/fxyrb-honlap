import { useJatek } from '../../context/JatekContext'
import { useClients } from '../../context/ClientsContext'
import { LOGGED_IN_UF_ID } from '../../data/initialClients'
import { EXERCISES, suggestedSequence } from '../../data/tornaSzintek'
import { EGYUTTMUKODES_SZINTEK, SZINT_NAP, type SzintAllapot } from '../../lib/jatek'
import { JatekIkonSvg } from './JelvenyPajzs'

// "idővonal" fül (2026.12.07., Marci kérésére: "Az a cél, hogy végig a 12
// szinten keresztül, vagyis a 10 hét együttműködés és a 14 hét utánkövetés
// alatt végig motiváltan tartsuk" … "legyen egy idővonal, ahol követni is
// tudja"). A program szintjei sorban, két szakaszra bontva (együttműködés /
// utánkövetés): a lezárt szintek számai és legend-jelölése, az aktuális szint
// haladása és legend-esélye, a jövőbeli szintek várható időpontja, a végén a
// cél.
// Takarítás (2026.12.07., Marci: "túl sok az infó (ne írjuk ki utólag se az
// üzenetet, se azt, hogy nem lett meg a legend szint)"): a gratuláló üzenetek
// csak a szintlépéskor látszanak, itt nem; a legend-esély csak addig látszik,
// amíg még elérhető.
// A jövőbeli szintek gyakorlatát nem áruljuk el előre.
// A program mindenkinél 12 szint; a 13. szint (ha az ügyfél tornaszint-
// sorrendje 13 szintes) az idővonalon nem jelenik meg (Marci, 2026.12.07.:
// "az idővonalon sem kell a 13. szint").
// Az együttműködés az 1–6. szint, az utánkövetés a 7. szinttől indul ("a 6.
// alkalmon még személyesen betanítja a gyt a 6. szintet").
// A fejléc számai külön csempékben, a program haladássávja alatta, saját
// felirattal és a két szakasz nevével (Marci: "az idővonal fölötti feliratok
// összezavaróak, olyan, mintha a skála felirata lenne").

function formatDatum(iso: string) {
  const [y, m, d] = iso.split('-')
  return `${y}.${m}.${d}.`
}

function SzintElem({ sz, gyakorlat }: { sz: SzintAllapot; gyakorlat?: string }) {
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
            {sz.legendHalad && !sz.legend && !sz.legendHalad.elveszett && (
              <p className="idovonal-legend-esely">
                <JatekIkonSvg ikon="gyemant" size={14} /> legend esély: {sz.legendHalad.most}/{SZINT_NAP} hero nap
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
      </div>
    </li>
  )
}

export default function IdovonalPanel() {
  const { allapot, szintekSzama } = useJatek()
  const { clients } = useClients()
  const client = clients.find((c) => c.id === LOGGED_IN_UF_ID)
  const sorrend = client ? suggestedSequence(client.variables) : []
  // a 13. (extra) szint nem kerül az idővonalra
  const szintek = allapot.szintek.filter((sz) => sz.szakasz !== 'extra')
  const aktualis = szintek.find((sz) => sz.allapot === 'aktualis')
  const elso = szintek[0]
  const osszNap = szintekSzama * SZINT_NAP
  const osszHet = szintekSzama * 2
  const ma = new Date().toISOString().slice(0, 10)
  const elteltNap = elso && elso.allapot !== 'jovo' ? Math.min(osszNap, Math.round((Date.parse(ma) - Date.parse(elso.kezdet)) / 86400000) + 1) : 0
  const het = Math.min(osszHet, Math.max(1, Math.ceil(elteltNap / 7)))
  const szazalek = Math.min(100, Math.round((elteltNap / osszNap) * 100))
  const egyuttmukodesArany = (EGYUTTMUKODES_SZINTEK / szintekSzama) * 100
  const program = allapot.jelvenyek.find((j) => j.id === 'program')
  const utolso = szintek[szintek.length - 1]
  const legendDb = szintek.filter((sz) => sz.legend).length

  const szakaszok: { kulcs: SzintAllapot['szakasz']; cim: string; leiras: string }[] = [
    { kulcs: 'egyuttmukodes', cim: 'együttműködés', leiras: `1–${EGYUTTMUKODES_SZINTEK}. szint · konzultációkkal` },
    { kulcs: 'utankovetes', cim: 'utánkövetés', leiras: `${EGYUTTMUKODES_SZINTEK + 1}–${szintekSzama}. szint · önállóan` },
  ]

  return (
    <div className="idovonal-panel">
      <div className="card-fyb mb-3">
        <h2 className="h6 mb-0">a programod</h2>
        <div className="idovonal-osszegzo">
          <div className="idovonal-stat">
            <span className="jatek-stat-cimke">szint</span>
            <span className="idovonal-nagy">
              {aktualis?.szint ?? szintekSzama}/{szintekSzama}
            </span>
          </div>
          <div className="idovonal-stat">
            <span className="jatek-stat-cimke">hét</span>
            <span className="idovonal-nagy">
              {het}/{osszHet}
            </span>
          </div>
          <div className="idovonal-stat">
            <span className="jatek-stat-cimke">legend szint</span>
            <span className="idovonal-nagy">{legendDb}</span>
          </div>
        </div>
        <div className="idovonal-program">
          <div className="idovonal-program-fej">
            <span>a program haladása</span>
            <strong>{szazalek}%</strong>
          </div>
          <div className="idovonal-halad idovonal-halad--program" role="progressbar" aria-valuemin={0} aria-valuemax={osszNap} aria-valuenow={elteltNap} aria-label="a program haladása">
            <span style={{ width: `${szazalek}%` }} />
            <i style={{ left: `${egyuttmukodesArany}%` }} />
          </div>
          <div className="idovonal-program-szakaszok" aria-hidden="true">
            <span style={{ width: `${egyuttmukodesArany}%` }}>együttműködés</span>
            <span>utánkövetés</span>
          </div>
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
                <SzintElem key={sz.szint} sz={sz} gyakorlat={sorrend[sz.szint - 1] ? EXERCISES[sorrend[sz.szint - 1]].name : undefined} />
              ))}
            {szk.kulcs === 'utankovetes' && utolso && (
              <li className={`idovonal-elem idovonal-cel ${program?.datum ? 'is-kesz' : 'is-jovo'}`}>
                <span className="idovonal-jel" aria-hidden="true">
                  <JatekIkonSvg ikon="trofea" size={16} />
                </span>
                <div className="idovonal-tartalom">
                  <h3 className="idovonal-cim">cél: a program vége</h3>
                  <div className="idovonal-datum">{program?.datum ? `teljesítve: ${formatDatum(program.datum)}` : `várható: ${formatDatum(utolso.veg)}`}</div>
                </div>
              </li>
            )}
          </ol>
        </section>
      ))}
    </div>
  )
}
