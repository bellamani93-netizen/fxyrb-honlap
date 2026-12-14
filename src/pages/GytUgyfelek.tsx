import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import { useClients } from '../context/ClientsContext'
import { getSelectedClientId, setSelectedClientId, type Client } from '../data/initialClients'
import { LOGGED_IN_GYT_ID } from '../data/colleagues'
import { useCalendar } from '../context/CalendarContext'
import { BUSINESS_HOURS, formatISODate } from '../data/calendarData'
import CapacityTimeline from '../components/CapacityTimeline'
import { useCapacityRows } from '../hooks/useCapacityRows'

// Ügyfél-táblázat (2026.12.14., Marci kérésére): "a "kivel dolgozunk"
// kiemelés kerüljön közvetlenül a váltókapcsoló alá. Alatta az ügyfelek
// listában jelenjenek meg. A lista oszlopcímei: Név, alkalom (ez a következő
// alkalom száma), státusz (mai, aktív, utánkövetésben, lezárt), kezdés (ez a
// kezdési dátum). Az oszlopcímek mellett kis háromszög, amivel az adott
// oszlop szerint lehet rendezni sorba a táblázatot." Egyeztetés után a
// kereső, a "szűrés" legördülő és a magyarázó szöveg kikerült (a státusz
// szerinti rendezés váltja ki a szűrést); alapból státusz szerint rendez,
// a mai ügyfelekkel kezdve, azon belül név szerint.
type Statusz = 'mai' | 'aktiv' | 'utankovetes' | 'lezart'
const STATUSZ_CIMKE: Record<Statusz, string> = { mai: 'mai', aktiv: 'aktív', utankovetes: 'utánkövetésben', lezart: 'lezárt' }
const STATUSZ_SORREND: Record<Statusz, number> = { mai: 0, aktiv: 1, utankovetes: 2, lezart: 3 }

type Oszlop = 'nev' | 'alkalom' | 'statusz' | 'kezdes'
const OSZLOPOK: { key: Oszlop; label: string }[] = [
  { key: 'nev', label: 'név' },
  { key: 'alkalom', label: 'alkalom' },
  { key: 'statusz', label: 'státusz' },
  { key: 'kezdes', label: 'kezdés' },
]

type Sor = { client: Client; alkalom: number | null; statusz: Statusz; kezdes: string | null }

// a kezdési dátum a "startTime" datetime-local string dátum-részéből,
// pl. "2026.06.30."
function formatStartDate(startTime: string | undefined) {
  if (!startTime) return null
  const [datePart] = startTime.split('T')
  const [y, m, d] = datePart.split('-').map(Number)
  if (!y || !m || !d) return null
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${y}.${pad(m)}.${pad(d)}.`
}

export default function GytUgyfelek() {
  const navigate = useNavigate()
  const location = useLocation()
  const { clients } = useClients()
  const { getClientConsultations, getBookingMeta, nextAlkalomForClient, today } = useCalendar()
  const [rendezes, setRendezes] = useState<{ oszlop: Oszlop; irany: 'asc' | 'desc' }>({ oszlop: 'statusz', irany: 'asc' })
  // felső váltókapcsoló (2026.12.04., Marci kérésére): "ügyfeleim" lista vagy
  // "párhuzamos kapacitás" idővonal — a GYT csak a saját ügyfeleit látja
  const [view, setView] = useState<'lista' | 'kapacitas'>('lista')
  const capacityRows = useCapacityRows(LOGGED_IN_GYT_ID)
  // csak a saját (hozzá rendelt) ügyfelek — az összevont nyilvántartásban
  // MINDEN gyt ugyanazt a listát olvassa, ezért itt szűrünk (2026.09.01.,
  // ügyfél-nyilvántartások összevonása, ld. Design jegyzet 49. pont)
  const ownClients = clients.filter((c) => c.assignedGytId === LOGGED_IN_GYT_ID)
  const todayISO = formatISODate(today)
  // "mai" ügyfél (2026.12.14.-től): akinek mára van konzultációja (vagy
  // tervezett időpontja) a GYT naptárában — UGYANAZ a forrás, mint a naptár
  // "mai konzultációk" listája (getBookingMeta), kiegészítve a ténylegesen
  // rögzített konzultációkkal (getClientConsultations). Korábban csak az
  // utóbbit nézte, ezért a naptárban mára látszó demo-időpontok ügyfelei
  // nem számítottak "mai"-nak.
  const maiNevek = new Set(
    BUSINESS_HOURS.map((hour) => getBookingMeta(LOGGED_IN_GYT_ID, todayISO, hour))
      .filter((m) => (m.kind === 'terv' || m.kind === 'konzultacio') && m.name)
      .map((m) => m.name as string)
  )
  function isTodayClient(client: Client): boolean {
    return maiNevek.has(client.name) || getClientConsultations(client.id).some((c) => c.dateISO === todayISO)
  }
  // státusz: a lezárt/utánkövetés a `programPhase`-ből jön (ld.
  // initialClients.ts), a többi aktív — ezen belül "mai", akinek van mára
  // ténylegesen rögzített konzultációja.
  function statuszOf(client: Client): Statusz {
    if (client.programPhase === 'archivalt') return 'lezart'
    if (client.programPhase === 'utankovetes') return 'utankovetes'
    return isTodayClient(client) ? 'mai' : 'aktiv'
  }
  const sorok: Sor[] = ownClients.map((client) => {
    const statusz = statuszOf(client)
    return {
      client,
      statusz,
      // a következő alkalom száma — csak az aktív együttműködésben van értelme
      alkalom: statusz === 'mai' || statusz === 'aktiv' ? nextAlkalomForClient(LOGGED_IN_GYT_ID, client.name) : null,
      kezdes: client.startTime ?? null,
    }
  })
  const nevSzerint = (a: Sor, b: Sor) => a.client.name.localeCompare(b.client.name, 'hu')
  function osszevet(a: Sor, b: Sor): number {
    switch (rendezes.oszlop) {
      case 'nev':
        return nevSzerint(a, b)
      case 'alkalom':
        return (a.alkalom ?? Infinity) - (b.alkalom ?? Infinity)
      case 'statusz':
        return STATUSZ_SORREND[a.statusz] - STATUSZ_SORREND[b.statusz]
      case 'kezdes':
        return (a.kezdes ?? '').localeCompare(b.kezdes ?? '')
    }
  }
  const rendezett = [...sorok].sort((a, b) => {
    // hiányzó érték (nincs alkalom / kezdés) mindig a lista végére kerül
    const hianyA = rendezes.oszlop === 'alkalom' ? a.alkalom === null : rendezes.oszlop === 'kezdes' ? !a.kezdes : false
    const hianyB = rendezes.oszlop === 'alkalom' ? b.alkalom === null : rendezes.oszlop === 'kezdes' ? !b.kezdes : false
    if (hianyA !== hianyB) return hianyA ? 1 : -1
    const d = osszevet(a, b) * (rendezes.irany === 'asc' ? 1 : -1)
    return d !== 0 ? d : nevSzerint(a, b)
  })
  function rendez(oszlop: Oszlop) {
    setRendezes((prev) => (prev.oszlop === oszlop ? { oszlop, irany: prev.irany === 'asc' ? 'desc' : 'asc' } : { oszlop, irany: 'asc' }))
  }
  // ha nincs kiválasztott ügyfél (első belépés, vagy egy másik almenüről
  // idekerülve, mert még nem volt kiválasztás), erre hívjuk fel a figyelmet —
  // ez a jelzés csak az induló állapotot mutatja, egy választás után eltűnik.
  // A tárolt id-t a LIVE saját-ügyfél listával szemben is ellenőrizzük, mert
  // getSelectedClientId() önmagában már nem validál (ld. initialClients.ts).
  const [noSelection] = useState(() => {
    const id = getSelectedClientId()
    return id === null || !ownClients.some((c) => c.id === id)
  })

  // ha egy másik GYT-oldal (videókiosztás/állapotfelmérők/munkafüzet)
  // "előbb válassz ügyfelet" jelzése miatt kerültünk ide, a `location.state`
  // `from`-ja tárolja, honnan jöttünk (ld. a 3 érintett oldal "ügyfeleim
  // megnyitása" gombját) — választás után ODA térünk vissza, nem mindig a
  // videókiosztásra (2026.09.19., Marci kérésére: "miután választottam
  // ügyfelet, akkor egyből [az onnan navigált] oldalt akarom látni").
  // Közvetlenül a nav-menüből idenavigálva (nincs `from`) a régi, alapértelmezett
  // célra megyünk, változatlanul.
  const from = (location.state as { from?: string } | null)?.from

  function choose(id: string) {
    setSelectedClientId(id)
    navigate(from ?? '/gyt/videokiosztas')
  }

  return (
    <section className="py-3 py-lg-5">
      {/* a párhuzamos kapacitás nézet a teljes szélességet kapja (mint a SALES
         kapacitás-fülén), hogy az idővonal görgetés nélkül elférjen — Marci
         kérésére, 2026.12.04. */}
      <div className="container-fluid" style={{ maxWidth: view === 'lista' ? 900 : undefined }}>
        {/* mobilon a cím + keresés fixen a tetején marad, csak a lista (és a
           fölötte lévő tájékoztató szövegek) görgetnek alatta — asztalon
           változatlan, egyszerű dokumentum-görgetés (2026.09.01., Marci
           kérésére). */}
        <div className="mobile-sticky-header">
          <div className="app-page-header mb-3">
            <h1 className="app-page-title mb-0">ügyfeleim</h1>
          </div>
          <div className="auth-tabs mb-3">
            <button type="button" className={`auth-tab ${view === 'lista' ? 'active' : ''}`} onClick={() => setView('lista')}>
              ügyfeleim
            </button>
            <button type="button" className={`auth-tab ${view === 'kapacitas' ? 'active' : ''}`} onClick={() => setView('kapacitas')}>
              párhuzamos kapacitás
            </button>
          </div>
        </div>

        {view === 'kapacitas' && (
          <div className="card-fyb">
            <CapacityTimeline rows={capacityRows} today={today} ariaLabel="ügyfeleim idővonala" emptyText="még nincs befizetett ügyfeled." />
          </div>
        )}

        {view === 'lista' && (
        <>
        {noSelection && (
          <div className="select-client-notice mb-3">
            <Icon src="/icons/ikon_csengo.svg" style={{ width: '1.4rem', height: '1.4rem', flexShrink: 0 }} />
            <span>kivel dolgozunk? válassz ügyfelet a listából!</span>
          </div>
        )}

        <div className="card-fyb ugyfel-tabla-card">
          {rendezett.length === 0 ? (
            <p className="mb-0 text-center" style={{ color: 'var(--color-text-muted)' }}>még nincs ügyfeled.</p>
          ) : (
            <table className="ugyfel-tabla">
              <thead>
                <tr>
                  {OSZLOPOK.map((o) => {
                    const aktiv = rendezes.oszlop === o.key
                    return (
                      <th
                        key={o.key}
                        scope="col"
                        aria-sort={aktiv ? (rendezes.irany === 'asc' ? 'ascending' : 'descending') : 'none'}
                      >
                        <button type="button" className={`ugyfel-tabla-rendez ${aktiv ? 'is-active' : ''}`} onClick={() => rendez(o.key)}>
                          {o.label}
                          <span className="ugyfel-tabla-nyil" aria-hidden="true">
                            {aktiv && rendezes.irany === 'desc' ? '▼' : '▲'}
                          </span>
                        </button>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {rendezett.map(({ client: c, alkalom, statusz, kezdes }) => (
                  <tr key={c.id} onClick={() => choose(c.id)}>
                    <td>
                      <button type="button" className="ugyfel-tabla-nev" onClick={(e) => { e.stopPropagation(); choose(c.id) }}>
                        {c.name}
                        {c.isNew && <span className="new-client-badge">új</span>}
                      </button>
                    </td>
                    <td>{alkalom !== null ? `${alkalom}.` : '—'}</td>
                    <td>
                      <span className={`ugyfel-statusz ugyfel-statusz--${statusz}`}>{STATUSZ_CIMKE[statusz]}</span>
                    </td>
                    <td className="text-nowrap">{formatStartDate(kezdes ?? undefined) ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        </>
        )}
      </div>
    </section>
  )
}
