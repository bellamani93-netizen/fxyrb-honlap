import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useJatek } from '../../context/JatekContext'
import { jelvenyErtek, type Jelveny, type SzintAllapot } from '../../lib/jatek'
import { programVegeUzenet, szintVegeUzenet } from '../../data/szintUzenetek'
import JelvenyPajzs from './JelvenyPajzs'

// Új jelvény ünneplése (2026.12.04., Marci kérésére): "az épp elért jelvény
// jelenjen meg a képernyő közepén, és 1mp után húzódjon vissza az
// eredményeim menübe". Lépések: felugrik (be) → kattintásig áll (all) →
// összezsugorodva a menüpont felé repül (repul). Telefonon, ahol az
// oldalmenü rejtve van, a menü-gomb felé repül. Kattintásra azonnal
// továbbrepül. Csökkentett mozgás beállításnál nincs repülés, csak elhalványul.
//
// Több jelvény egyszerre (2026.12.04., Marci kérésére): "ha egy nap több
// jelvényt is szerez, akkor egyszerre jelenjenek meg a képernyőn egymás
// mellett, középen és kicsit nagyobb méretben az értékesebb". Az egy
// mentéssel szerzett jelvények egy csoportban jönnek; a legértékesebb
// (ld. jelvenyErtek: koronás > teljesítmény > tünet, azon belül a nehezebb)
// középen, nagyobban, a többi csökkenő sorrendben felváltva jobbra-balra.
// Ilyenkor csak a címek látszanak, a leírás a jelvényeim fülön olvasható.
//
// Kattintásig marad (2026.12.04., Marci kérésére): "amikor megkapja a
// jelvényt, akkor maradjon a képernyőn addig, míg rá/ mellé nem kattint" —
// az 1 mp-es automatikus továbblépés megszűnt; kattintásra/koppintásra
// (bárhová), vagy Enter / szóköz / Esc billentyűre repül a menübe. A háttér
// erősebben elsötétül, hogy a jelvények jobban kiváljanak.
//
// Szintlépés és program vége (2026.12.07., Marci kérésére): a szintlépés
// jelvénye mellett saját gratuláló üzenet (data/szintUzenetek.ts) és a most
// lezárt szint összegzése; a program végén záróüzenet és a teljes program
// összegzése.

const BE_MS = 350
const REPUL_MS = 650

type Fazis = 'be' | 'all' | 'repul'

function celElem(): HTMLElement | null {
  const jeloltek = Array.from(document.querySelectorAll<HTMLElement>('[data-jatek-cel]'))
  return jeloltek.find((el) => el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0) ?? null
}

/** érték szerint csökkenő sorrend, a legértékesebb középre, a többi felváltva jobbra-balra */
function elrendez(csoport: Jelveny[]): { jelveny: Jelveny; fo: boolean }[] {
  const sorban = [...csoport].sort((a, b) => jelvenyErtek(b) - jelvenyErtek(a))
  const sor: { jelveny: Jelveny; fo: boolean }[] = []
  sorban.forEach((jelveny, i) => {
    if (i === 0) sor.push({ jelveny, fo: true })
    else if (i % 2 === 1) sor.push({ jelveny, fo: false })
    else sor.unshift({ jelveny, fo: false })
  })
  return sor
}

/** pajzs-méretek: a fő kb. másfélszer akkora, mint a többi; keskeny
 * képernyőn (pl. telefonon sok jelvénnyel) arányosan kisebbek és sűrűbbek,
 * hogy egy sorban elférjenek */
function meretek(db: number) {
  const hely = Math.min(window.innerWidth - 32, 960)
  if (db === 1) return { fo: 150, mellek: 0, slot: 0, keskeny: false }
  const szamol = (foArany: number, res: number) => {
    const fo = Math.min(150, Math.round(hely * foArany))
    const slot = Math.min(fo * 0.8, Math.floor((hely - fo - res * (db - 1)) / (db - 1)))
    return { fo, slot, mellek: Math.min(Math.round(fo * 0.68), Math.round(slot * 0.9)) }
  }
  const tag = szamol(0.3, 12)
  if (tag.slot >= 84) return { ...tag, keskeny: false }
  return { ...szamol(0.26, 6), keskeny: true }
}

/** néhány szám a lezárt szintről / a teljes programról */
function Osszegzes({ cim, sorok }: { cim: string; sorok: [string, string][] }) {
  return (
    <div className="jelveny-unneples-osszegzes">
      <div className="jelveny-unneples-osszegzes-cim">{cim}</div>
      <dl>
        {sorok.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function szintSorok(sz: SzintAllapot): [string, string][] {
  return [
    ['edzésnap', `${sz.edzesnap}/${sz.nap}`],
    ['tünet nélküli edzés', String(sz.tisztaEdzes)],
    ['átlagos nem hajolás', sz.atlagNemHajolas === null ? '–' : `${sz.atlagNemHajolas}%`],
    ['pont', String(sz.pont)],
  ]
}

export default function JelvenyUnneples() {
  const { unnepelendo, unnepelve, allapot, szintekSzama } = useJatek()
  const csoport = unnepelendo[0]
  const kulcs = csoport?.map((j) => j.id).join('|') ?? ''
  const elemek = useMemo(() => (csoport ? elrendez(csoport) : []), [kulcs]) // eslint-disable-line react-hooks/exhaustive-deps
  const [fazis, setFazis] = useState<Fazis>('be')
  const [repulStilus, setRepulStilus] = useState<CSSProperties[]>([])
  const pajzsRefek = useRef<(HTMLDivElement | null)[]>([])
  const retegRef = useRef<HTMLDivElement>(null)
  const erintos = typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches
  const csokkentett = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  // új csoportnál előről
  useLayoutEffect(() => {
    if (!csoport) return
    setFazis('be')
    setRepulStilus([])
  }, [kulcs]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!csoport) return
    if (fazis === 'be') {
      const t = window.setTimeout(() => setFazis('all'), BE_MS)
      return () => window.clearTimeout(t)
    }
    if (fazis === 'all') return
    const t = window.setTimeout(() => unnepelve(), REPUL_MS)
    return () => window.clearTimeout(t)
  }, [fazis, kulcs]) // eslint-disable-line react-hooks/exhaustive-deps

  // fókusz a rétegre (képernyőolvasó, billentyűzet), és billentyűvel is tovább lehet lépni
  useEffect(() => {
    if (!csoport) return
    retegRef.current?.focus()
  }, [kulcs]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!csoport || fazis === 'repul') return
    const billentyu = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault()
        indulj()
      }
    }
    window.addEventListener('keydown', billentyu)
    return () => window.removeEventListener('keydown', billentyu)
  }, [fazis, kulcs]) // eslint-disable-line react-hooks/exhaustive-deps

  function indulj() {
    const cel = celElem()
    const b = cel?.getBoundingClientRect()
    setRepulStilus(
      elemek.map((_, i) => {
        const pajzs = pajzsRefek.current[i]
        if (!b || !pajzs || csokkentett) return { opacity: 0 }
        const a = pajzs.getBoundingClientRect()
        const dx = b.left + b.width / 2 - (a.left + a.width / 2)
        const dy = b.top + b.height / 2 - (a.top + a.height / 2)
        return { transform: `translate(${dx}px, ${dy}px) scale(${Math.min(0.18, 27 / a.width)})`, opacity: 0.35 }
      }),
    )
    setFazis('repul')
  }

  if (!csoport) return null

  const egy = elemek.length === 1
  const m = meretek(elemek.length)

  // szintlépés: üzenet + az épp lezárt szint összegzése; program vége: záróüzenet + összesítés
  const egyetlen = egy ? elemek[0].jelveny : null
  const szintLepes = egyetlen && /^szint-\d+$/.test(egyetlen.id) ? Number(egyetlen.id.slice(6)) : null
  const lezart = szintLepes ? allapot.szintek.find((sz) => sz.szint === szintLepes - 1) : undefined
  const programVege = egyetlen?.id === 'program'
  const uzenet = szintLepes ? szintVegeUzenet(szintLepes - 1, szintekSzama) : programVege ? programVegeUzenet(szintekSzama) : null
  const programSorok: [string, string][] = programVege
    ? [
        ['edzésnap', String(allapot.szintek.reduce((s, sz) => s + sz.edzesnap, 0))],
        ['legend szint', String(allapot.szintek.filter((sz) => sz.legend).length)],
        ['jelvény', String(allapot.jelvenyek.filter((j) => j.datum).length)],
        ['összes pont', String(allapot.osszesPont)],
      ]
    : []

  return (
    <div
      ref={retegRef}
      tabIndex={-1}
      className={`jelveny-unneples jelveny-unneples--${fazis}`}
      role="alertdialog"
      aria-live="assertive"
      aria-label={egy ? `új jelvény: ${elemek[0].jelveny.cim}` : `új jelvények: ${elemek.map((e) => e.jelveny.cim).join(', ')}`}
      onClick={() => fazis !== 'repul' && indulj()}
    >
      {/* csoportonként új elem — különben a következő csoport az előző
         repülés végpontjáról "visszarepülne" középre */}
      <div key={kulcs} className="jelveny-unneples-tartalom">
        {egy ? (
          <>
            <div ref={(el) => void (pajzsRefek.current[0] = el)} className="jelveny-unneples-pajzs" style={repulStilus[0]}>
              <JelvenyPajzs jelveny={elemek[0].jelveny} megvan size={m.fo} />
            </div>
            <div className="jelveny-unneples-szoveg">
              <div className="jelveny-unneples-gratula">gratulálunk!</div>
              <div className="jelveny-unneples-cim">{elemek[0].jelveny.cim}</div>
              {uzenet ? <p className="jelveny-unneples-uzenet">{uzenet}</p> : <div className="jelveny-unneples-leiras">{elemek[0].jelveny.leiras}</div>}
              {lezart && <Osszegzes cim={`a(z) ${lezart.szint}. szinted számokban`} sorok={szintSorok(lezart)} />}
              {programVege && <Osszegzes cim="a programod számokban" sorok={programSorok} />}
            </div>
          </>
        ) : (
          <>
            <div className="jelveny-unneples-szoveg jelveny-unneples-fejlec">
              <div className="jelveny-unneples-gratula">gratulálunk!</div>
              <div className="jelveny-unneples-cim">{elemek.length} új jelvény</div>
            </div>
            <ul className={`jelveny-unneples-sor ${m.keskeny ? 'is-keskeny' : ''}`}>
              {elemek.map((e, i) => (
                <li key={e.jelveny.id} className={`jelveny-unneples-elem ${e.fo ? 'is-fo' : ''}`} style={{ width: e.fo ? m.fo : m.slot }}>
                  <div ref={(el) => void (pajzsRefek.current[i] = el)} className="jelveny-unneples-pajzs" style={repulStilus[i]}>
                    <JelvenyPajzs jelveny={e.jelveny} megvan size={e.fo ? m.fo : m.mellek} />
                  </div>
                  <span className="jelveny-unneples-elem-cim">{e.jelveny.cim}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="jelveny-unneples-tovabb" aria-hidden="true">
          {erintos ? 'koppints' : 'kattints'} bárhová a folytatáshoz
        </div>
      </div>
    </div>
  )
}
