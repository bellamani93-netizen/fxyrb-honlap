import { useId } from 'react'
import type { JatekIkon, Jelveny } from '../../lib/jatek'

// Címerpajzs alakú jelvény (2026.12.04., Marci kérésére: "címerpajzs alakú
// jelvényt akarok"; a 4 bemutatott forma közül az 1. — klasszikus pajzs,
// egyenes tető, csúcsos alj — az alap, a csúcsjelvények koronás, bástyás
// tetejű pajzsot kapnak).
// Színek:
// - teljesítmény: lime kitöltés, navy ikon/felirat (mindkét témában);
// - tünet: elsődleges szín (világos módban teal + fehér, sötétben menta + navy);
// - még meg nem szerzett: szaggatott körvonal, halvány szöveg.
// Az ikonok a projekt vonalas ikonjaihoz igazodó, lekerekített végű
// vonalrajzok (ideiglenesek — Marci később lecserélheti őket).

const IKON_PATH: Record<JatekIkon, string> = {
  lang: 'M12 2.8c.9 3.4 5.2 5.4 5.2 10.4a5.2 5.2 0 0 1-10.4 0c0-2.3 1.2-3.8 2.5-5 .3 1.7 1.1 2.7 2.1 3C10.9 8.7 11.1 5.8 12 2.8z',
  korona: 'M4.2 17.5 3 7.8l5.2 4.3L12 4.6l3.8 7.5L21 7.8l-1.2 9.7z M5 20.6h14',
  trofea: 'M8 4h8v5.2a4 4 0 0 1-8 0z M8 6.2H5.2a3 3 0 0 0 2.9 3.6 M16 6.2h2.8a3 3 0 0 1-2.9 3.6 M12 13.2v3.8 M8.6 20.4h6.8 M9.8 17h4.4v3.4H9.8z',
  pipa: 'M4.5 12.5l5 5 10-11',
  gyemant: 'M7 4h10l4 5.4L12 20.6 3 9.4z M3 9.4h18 M9.6 4 12 9.4 14.4 4 M8 9.4l4 11.2 4-11.2',
  csillag: 'M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.4L12 17.4l-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z',
  level: 'M5 19.4C4.8 11 9.6 5.6 19.4 4.6 19 13.8 13.6 19.2 5 19.4z M5 19.4l7.4-7.4',
  sulyzo: 'M2.8 10v4 M6 7.6v8.8 M18 7.6v8.8 M21.2 10v4 M6 12h12',
  // szintlépés: lépcső, fölötte külön, vele párhuzamos nyíl (2026.12.07.,
  // Marci: "elcsúszott a nyíl, nem jól látszik" — a korábbi nyílhegy
  // rácsúszott a lépcső tetejére)
  lepcso: 'M3 20.5h5v-5h5v-5h5v-5h3 M3 13 9.5 6.5 M5.9 6.5h3.6v3.6',
  het: 'M4 5.6h16v14.6H4z M4 9.8h16 M8.2 3v4.6 M15.8 3v4.6 M8.8 15l2.2 2.2 4.4-4.4',
  javulas: 'M3 6.6l6.2 6.2 3.8-3.8 8 8 M15 17h6v-6',
  villam: 'M13.4 2.6 5.2 13.8h6.2l-1 7.6 8.4-11.2h-6.2z',
  ora: 'M12 3.2a8.8 8.8 0 1 0 0 17.6 8.8 8.8 0 1 0 0-17.6z M12 7.4V12l3.2 2.2',
  // keljfeljancsi: kerek test, rajta fej hegyes sapkával, a talajon; 30
  // fokban jobbra dől, fölötte balra mutató ív, amerre fel fog állni
  // (2026.12.07., Marci kérésére)
  keljfel: 'M9.3 15.6a5.3 5.3 0 1 0 10.6 0a5.3 5.3 0 1 0 -10.6 0z M16.1 9.1a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0z M17.7 7 20.7 5.1 20.5 8.6 M9.4 22.2h10.4 M15.9 3.1A12.6 12.6 0 0 0 3.9 8.9 M7 8L3.9 8.9L3.4 5.8',
}

export function JatekIkonSvg({ ikon, size = 24, strokeWidth = 2 }: { ikon: JatekIkon; size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={IKON_PATH[ikon]} />
    </svg>
  )
}

const PAJZS = 'M4 4H60V32C60 52 46 64 32 71C18 64 4 52 4 32Z'
const PAJZS_KORONAS = 'M4 4H14V10H24V4H40V10H50V4H60V34C60 52 46 64 32 71C18 64 4 52 4 34Z'
const PAJZS_KERET = 'M5 5H59V32C59 51 46 63 32 70C18 63 5 51 5 32Z'
const PAJZS_KORONAS_KERET = 'M5 5H13V11H25V5H39V11H51V5H59V34C59 51 46 63 32 70C18 63 5 51 5 34Z'

// Csiszolt "piramis" pajzs (2026.12.07., Marci választása a térhatású
// ötletek közül: "megyünk tovább a piramissal"): körben ferde perem (fent a
// legvilágosabb, balra világos, jobbra a legsötétebb — a fény bal felülről
// jön), a belső lap pedig a (32, 30) csúcspontba futó három lapra bomlik.
// A lapok a sima pajzs (0,8-szoros, belső) geometriájából jönnek; a koronás
// pajzsot ugyanezek a lapok töltik ki, a pajzs körvonalára vágva.
const LAP_FEL = 'M4 4H60L54.4 10.4L9.6 10.4Z'
const LAP_BAL = 'M4 4V32C4 52 18 64 32 71L32 64C20.8 58.4 9.6 48.8 9.6 32.8L9.6 10.4Z'
const LAP_KOZEP_FEL = 'M9.6 10.4L54.4 10.4L32 30Z'
const LAP_KOZEP_BAL = 'M9.6 10.4L32 30L32 64C20.8 58.4 9.6 48.8 9.6 32.8Z'
const LAP_KOZEP_JOBB = 'M54.4 10.4L32 30L32 64C43.2 58.4 54.4 48.8 54.4 32.8Z'

export default function JelvenyPajzs({ jelveny, size = 64, megvan }: { jelveny: Pick<Jelveny, 'track' | 'ikon' | 'ertek' | 'koronas' | 'cim'>; size?: number; megvan: boolean }) {
  const cls = `jelveny-pajzs jelveny-pajzs--${megvan ? jelveny.track : 'zarolt'}`
  const vagas = `jp-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  // felirat nélkül (pl. a verseny kategória-dobozain) az ikon a pajzs közepén áll
  const iy = jelveny.ertek ? (jelveny.koronas ? 15 : 12) : 21
  const ty = jelveny.koronas ? 53 : 50
  const fs = jelveny.ertek.length <= 2 ? 15 : jelveny.ertek.length <= 3 ? 13 : 11
  const korvonal = jelveny.koronas ? PAJZS_KORONAS : PAJZS
  // bevésés (2026.12.07., Marci: "Az ikonok és feliratok olyanok legyenek,
  // mintha bevésés lenne a pajzson" … "Legyen mindenhol vastagabb a
  // fény-árnyék hatás" … "Most úgy néz ki, mintha ugyanaz le lenne írva 3x"):
  // az ikon és a felirat egyetlen rajzolat, egy SVG-szűrő adja a mélységet.
  // A fény balról felülről jön: a vájat bal felső belső peremén árnyék (csak
  // a rajzolaton belül), a jobb alsó külső peremén élfény (csak azon kívül).
  const ikon = (
    <g transform={`translate(19 ${iy}) scale(1.0833)`} className="jelveny-pajzs-ikon" fill="none" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
      <path d={IKON_PATH[jelveny.ikon]} />
    </g>
  )
  const felirat = (
    <text x={32} y={ty} textAnchor="middle" className="jelveny-pajzs-ertek" fontSize={fs}>
      {jelveny.ertek}
    </text>
  )
  return (
    <svg className={cls} width={size} height={(size * 74) / 64} viewBox="0 0 64 74" role="img" aria-label={jelveny.cim}>
      {megvan ? (
        <>
          <defs>
            <clipPath id={vagas}>
              <path d={korvonal} />
            </clipPath>
            <filter id={`${vagas}-v`} x="-20%" y="-20%" width="140%" height="140%">
              <feOffset in="SourceAlpha" dx={0.75} dy={0.85} result="le" />
              <feComposite in="SourceAlpha" in2="le" operator="out" result="belsoPerem" />
              <feGaussianBlur in="belsoPerem" stdDeviation={0.25} result="belsoElmos" />
              <feFlood className="jp-szuro-arnyek" />
              <feComposite in2="belsoElmos" operator="in" />
              <feComposite in2="SourceAlpha" operator="in" result="arnyek" />
              <feComposite in="le" in2="SourceAlpha" operator="out" result="kulsoPerem" />
              <feFlood className="jp-szuro-el" />
              <feComposite in2="kulsoPerem" operator="in" result="el" />
              <feMerge>
                <feMergeNode in="el" />
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="arnyek" />
              </feMerge>
            </filter>
          </defs>
          <g clipPath={`url(#${vagas})`}>
            <path className="jp-jobb" d={korvonal} />
            <path className="jp-fel" d={LAP_FEL} />
            <path className="jp-bal" d={LAP_BAL} />
            <path className="jp-kozep-fel" d={LAP_KOZEP_FEL} />
            <path className="jp-kozep-bal" d={LAP_KOZEP_BAL} />
            <path className="jp-kozep-jobb" d={LAP_KOZEP_JOBB} />
          </g>
          <g filter={`url(#${vagas}-v)`}>
            {ikon}
            {felirat}
          </g>
        </>
      ) : (
        <>
          <path className="jelveny-pajzs-keret" d={jelveny.koronas ? PAJZS_KORONAS_KERET : PAJZS_KERET} />
          {ikon}
          {felirat}
        </>
      )}
    </svg>
  )
}
