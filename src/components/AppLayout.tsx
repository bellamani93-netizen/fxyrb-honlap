import { useState } from 'react'
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'
import Icon from './Icon'
import { getAdminView, setAdminView } from '../hooks/useAdminEditGuard'
import { withBase } from '../lib/assetUrl'
import { useAllapotfelmero } from '../context/AllapotfelmeroContext'
import { useOktatoanyag } from '../context/OktatoanyagContext'
import { useClients } from '../context/ClientsContext'
import { useNextStep } from '../hooks/useNextStep'
import { countUnseenReplies, useKerdesek } from '../context/KerdesekContext'
import { LOGGED_IN_UF_ID } from '../data/initialClients'
import { useJatek } from '../context/JatekContext'
import JelvenyUnneples from './jatek/JelvenyUnneples'

export type NavItem = {
  to?: string
  label: string
  icon: string
  locked?: boolean
  /** kis lime pötty a menüponton, benne egy számmal (pl. új ügyfelek száma). */
  badge?: number
  /** a kezdő útvonal soron lévő lépése: sárga "következő" jelölés (ld. useNextStep) */
  next?: boolean
  /** ide "repül be" az újonnan szerzett jelvény (játék, 2026.12.04.) */
  jatekCel?: boolean
}

// az "állapotfelmérő" a fiók LEGELSŐ, kötelező pontja (2026.09.03., Marci
// kérésére, 2. fázis) — amíg nincs kitöltve és elmentve, a többi menüpont
// zárolt marad (ld. App.tsx UgyfelGate, ami a tényleges útvonal-tiltást adja).
// "oktatóanyag" és "munkafüzet" feloldva (2026.09.18., Marci kérésére,
// 3. fázis — a 2026.09.17-i, kérdés nélkül épített első verzió visszavonva,
// ez az újraegyeztetett terv). Az "oktatóanyag" ugyanazzal a gatinggel
// nyílik, mint "gyakorlatok"/"eredményeim" (állapotfelmérő kitöltéséig
// zárolt); a "munkafüzet" EMELLETT azt is megköveteli, hogy mindkét lecke
// tudáscheck-je teljesítve legyen (Marci kérése: "ha ezek megvannak, akkor
// fér hozzá a munkafüzethez" — ld. OktatoanyagContext.tsx `allChecksCompleted`).
function buildUfNavItems(felmeresKesz: boolean, oktatoanyagKesz: boolean, unseenReplies: number, utankovetesben: boolean, nextTo: string | undefined, ujJelvenyek: number): NavItem[] {
  const items: NavItem[] = [
    // A menüsor sorrendje (Marci diktálása): checklist, oktatóanyag, munkafüzet,
    // konzultációk, gyakorlatok, állapotfelmérő, kérdéseim, utánkövetés (+ a
    // sorból kimaradt eredményeim a végén). Aki már kitöltötte az
    // állapotfelmérőt, minden belépés után a checklistre érkezik (Belepes.tsx).
    // Az állapotfelmérő kitöltéséig a többi menüpont zárolt (ld. App.tsx
    // UgyfelGate, ami a tényleges útvonal-tiltást adja); a "munkafüzet"
    // EMELLETT azt is megköveteli, hogy mindkét lecke tudáscheck-je teljesítve
    // legyen (ld. OktatoanyagContext.tsx `allChecksCompleted`).
    { to: '/checklist', label: 'checklist', icon: '/icons/ikon_checklist.svg', locked: !felmeresKesz },
    { to: '/oktatoanyag', label: 'oktatóanyag', icon: '/icons/ikon_tanulas.svg', locked: !felmeresKesz },
    { to: '/munkafuzet', label: 'munkafüzet', icon: '/icons/ikon_munkafuzet.svg', locked: !felmeresKesz || !oktatoanyagKesz },
    { to: '/konzultacioim', label: 'konzultációk', icon: '/icons/ikon_naptar.svg', locked: !felmeresKesz },
    { to: '/gyakorlatok', label: 'gyakorlatok', icon: '/icons/ikon_torna.svg', locked: !felmeresKesz },
    { to: '/allapotfelmero', label: 'állapotfelmérő', icon: '/icons/ikon_villanykorte.svg' },
    // "kérdéseim": szabad szöveges kérdés a saját GYT-nek; a pötty a még nem
    // látott válaszok száma. Az utánkövetés megnyílásakor (10 hét lezárva) új
    // kérdés már nem tehető fel, a korábbiak olvashatók maradnak.
    { to: '/kerdeseim', label: 'kérdéseim', icon: '/icons/ikon_csengo.svg', locked: !felmeresKesz, badge: unseenReplies || undefined },
    // "utánkövetés": csak a 10 hetet lezárt, 14 hetes utánkövetésben lévő
    // ÜF-nek nyílik meg (a GYT állítja be) — heti csoportos míting jelentkezés
    { to: '/utankovetes', label: 'utánkövetés', icon: '/icons/ikon_szintek.svg', locked: !felmeresKesz || !utankovetesben },
    // a lime pötty a még meg nem nézett új jelvények száma (játék,
    // 2026.12.04.) — ilyenkor a menüpont egyenesen a "jelvényeim" fülre visz
    { to: ujJelvenyek ? '/eredmenyeim?ful=jelvenyek' : '/eredmenyeim', label: 'eredményeim', icon: '/icons/ikon_csillag.svg', locked: !felmeresKesz, badge: ujJelvenyek || undefined, jatekCel: true },
  ]
  return items.map((it) => (it.to && it.to === nextTo ? { ...it, next: true } : it))
}

type AppLayoutProps = {
  navItems?: NavItem[]
  userName?: string
  role?: 'ugyfel' | 'gyt' | 'sales' | 'admin'
}

export function sessionName(role: 'ugyfel' | 'gyt' | 'sales' | 'admin' | undefined, fallback: string): string {
  if (!role) return fallback
  // ha az admin épp egy kolléga nevében néz egy GYT/SALES oldalt, a köszöntés
  // is az Ő nevét mutassa — pontosan azt kell látnia, amit a kolléga is látna
  if (role === 'gyt' || role === 'sales') {
    const view = getAdminView()
    if (view && view.role === role) return view.name
  }
  try {
    const raw = localStorage.getItem('fyb-session')
    if (!raw) return fallback
    const session = JSON.parse(raw) as { name?: string; role?: string }
    return session.role === role && session.name ? session.name : fallback
  } catch {
    return fallback
  }
}

export default function AppLayout({ navItems, userName = 'Péter', role }: AppLayoutProps) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const { completed: felmeresKesz } = useAllapotfelmero()
  const { allChecksCompleted } = useOktatoanyag()
  const { kerdesek } = useKerdesek()
  const nextStep = useNextStep()
  const { clients } = useClients()
  const { nemLatott: ujJelvenyek } = useJatek()
  const isUf = !navItems
  const items = navItems ?? buildUfNavItems(felmeresKesz, allChecksCompleted, countUnseenReplies(kerdesek, LOGGED_IN_UF_ID), clients.find((c) => c.id === LOGGED_IN_UF_ID)?.programPhase === 'utankovetes', nextStep?.to, ujJelvenyek)
  const displayName = sessionName(role, userName)
  const adminView = (role === 'gyt' || role === 'sales') ? getAdminView() : null
  const isAdminImpersonating = !!adminView && adminView.role === role

  function exitAdminView() {
    setAdminView(null)
    navigate('/admin/munkatarsak')
  }

  return (
    <div className="app-shell">
      <div className="app-topbar d-lg-none">
        <div className="app-topbar-row">
          <div className="brand-logo">
            <img src={withBase("/images/logo-light-bg.png")} alt="Fix Your Back" className="brand-logo-img logo-for-light" />
            <img src={withBase("/images/logo-dark-bg.png")} alt="Fix Your Back" className="brand-logo-img logo-for-dark" />
          </div>
          <div className="app-topbar-greeting">
            <span>Szia</span>
            <span className="app-topbar-greeting-name">{displayName}!</span>
          </div>
          <button
            type="button"
            className="btn-fyb btn-fyb-ghost app-topbar-menu-btn"
            aria-label={isUf && ujJelvenyek ? `menü — ${ujJelvenyek} új jelvény` : 'menü'}
            onClick={() => setOpen(true)}
            data-jatek-cel={isUf ? '' : undefined}
          >
            ☰
            {isUf && ujJelvenyek > 0 && <span className="app-topbar-menu-dot" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && <div className="app-sidebar-backdrop d-lg-none" onClick={() => setOpen(false)} />}

      <aside className={`app-sidebar ${open ? 'open' : ''}`}>
        <div className="app-sidebar-top">
          <div className="brand-logo">
            <img src={withBase("/images/logo-light-bg.png")} alt="Fix Your Back" className="brand-logo-img logo-for-light" />
            <img src={withBase("/images/logo-dark-bg.png")} alt="Fix Your Back" className="brand-logo-img logo-for-dark" />
          </div>
          <button type="button" className="app-sidebar-close d-lg-none" aria-label="menü bezárása" onClick={() => setOpen(false)}>
            ✕
          </button>
        </div>

        <div className="app-sidebar-user">
          <div className="app-sidebar-avatar">
            <Icon src="/icons/ikon_fiok.svg" />
          </div>
          <div className="fw-bold">Szia, {displayName}!</div>
        </div>

        <nav className="app-sidebar-nav">
          {items.map((item) =>
            item.locked ? (
              <span key={item.label} className="app-sidebar-link is-locked">
                <Icon src={item.icon} />
                <span className="flex-grow-1">{item.label}</span>
                <Icon src="/icons/ikon_lakat.svg" style={{ width: '1em', height: '1em' }} />
              </span>
            ) : (
              <NavLink key={item.label} to={item.to ?? '/'} className={`app-sidebar-link ${item.next ? 'is-next' : ''}`} onClick={() => setOpen(false)} data-jatek-cel={item.jatekCel ? '' : undefined}>
                <Icon src={item.icon} />
                <span className="flex-grow-1">{item.label}</span>
                {item.next && <span className="nav-next-pill" role="img" aria-label="következő lépés" title="következő lépés" />}
                {!!item.badge && <span className="nav-badge-dot">{item.badge}</span>}
              </NavLink>
            )
          )}
        </nav>

        <div className="app-sidebar-bottom">
          <Link
            to="/"
            className="app-sidebar-link"
            onClick={() => {
              setOpen(false)
              localStorage.removeItem('fyb-session')
              localStorage.removeItem('fyb-gyt-client')
              setAdminView(null)
            }}
          >
            <Icon src="/icons/ikon_vissza.svg" />
            <span className="flex-grow-1">kijelentkezés</span>
          </Link>
          <div className="d-flex align-items-center justify-content-between px-3 py-2">
            <span className="small" style={{ color: 'var(--color-text-muted)' }}>megjelenés</span>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      <main className="app-main">
        {isAdminImpersonating && (
          <div className="admin-view-banner">
            <span>admin nézet — éppen <strong>{adminView!.name}</strong> felületét látod</span>
            <button type="button" className="btn-fyb btn-fyb-outline" style={{ padding: '0.3rem 0.9rem', fontSize: '0.8rem' }} onClick={exitAdminView}>
              kilépés az admin nézetből
            </button>
          </div>
        )}
        <Outlet />
      </main>
      {isUf && <JelvenyUnneples />}
    </div>
  )
}
