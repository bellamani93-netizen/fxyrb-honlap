import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useJatek } from '../../context/JatekContext'
import JelvenyPajzs from './JelvenyPajzs'

// Új jelvény ünneplése (2026.12.04., Marci kérésére): "az épp elért jelvény
// jelenjen meg a képernyő közepén, és 1mp után húzódjon vissza az
// eredményeim menübe". Lépések: felugrik (be) → 1 mp-ig áll (all) →
// összezsugorodva a menüpont felé repül (repul). Telefonon, ahol az
// oldalmenü rejtve van, a menü-gomb felé repül. Több új jelvény egymás után
// jön. Kattintásra azonnal továbbrepül. Csökkentett mozgás beállításnál
// nincs repülés, csak elhalványul.

const BE_MS = 350
const ALL_MS = 1000
const REPUL_MS = 650

type Fazis = 'be' | 'all' | 'repul'

function celElem(): HTMLElement | null {
  const jeloltek = Array.from(document.querySelectorAll<HTMLElement>('[data-jatek-cel]'))
  return jeloltek.find((el) => el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0) ?? null
}

export default function JelvenyUnneples() {
  const { unnepelendo, unnepelve } = useJatek()
  const jelveny = unnepelendo[0]
  const [fazis, setFazis] = useState<Fazis>('be')
  const [repulStilus, setRepulStilus] = useState<CSSProperties>({})
  const pajzsRef = useRef<HTMLDivElement>(null)
  const csokkentett = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  // új jelvénynél előröl
  useLayoutEffect(() => {
    if (!jelveny) return
    setFazis('be')
    setRepulStilus({})
  }, [jelveny?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!jelveny) return
    if (fazis === 'be') {
      const t = window.setTimeout(() => setFazis('all'), BE_MS)
      return () => window.clearTimeout(t)
    }
    if (fazis === 'all') {
      const t = window.setTimeout(() => indulj(), ALL_MS)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => unnepelve(), REPUL_MS)
    return () => window.clearTimeout(t)
  }, [fazis, jelveny?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  function indulj() {
    const cel = celElem()
    const pajzs = pajzsRef.current
    if (cel && pajzs && !csokkentett) {
      const a = pajzs.getBoundingClientRect()
      const b = cel.getBoundingClientRect()
      const dx = b.left + b.width / 2 - (a.left + a.width / 2)
      const dy = b.top + b.height / 2 - (a.top + a.height / 2)
      setRepulStilus({ transform: `translate(${dx}px, ${dy}px) scale(0.18)`, opacity: 0.35 })
    } else {
      setRepulStilus({ opacity: 0 })
    }
    setFazis('repul')
  }

  if (!jelveny) return null

  return (
    <div
      className={`jelveny-unneples jelveny-unneples--${fazis}`}
      role="alertdialog"
      aria-live="assertive"
      aria-label={`új jelvény: ${jelveny.cim}`}
      onClick={() => fazis !== 'repul' && indulj()}
    >
      {/* jelvényenként új elem — különben a következő jelvény az előző repülés
         végpontjáról "visszarepülne" középre */}
      <div key={jelveny.id} className="jelveny-unneples-tartalom">
        <div ref={pajzsRef} className="jelveny-unneples-pajzs" style={repulStilus}>
          <JelvenyPajzs jelveny={jelveny} megvan size={150} />
        </div>
        <div className="jelveny-unneples-szoveg">
          <div className="jelveny-unneples-gratula">gratulálunk!</div>
          <div className="jelveny-unneples-cim">{jelveny.cim}</div>
          <div className="jelveny-unneples-leiras">{jelveny.leiras}</div>
        </div>
      </div>
    </div>
  )
}
