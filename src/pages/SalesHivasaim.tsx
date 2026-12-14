import { useState } from 'react'
import { addDays, formatISODate, getMondayOf, gytColorVar, hivasNev, type SalesCall, type SalesCallOutcome, type TimeSlot } from '../data/calendarData'
import GytWeeklyCalendar from '../components/GytWeeklyCalendar'
import WeekNavHeader from '../components/WeekNavHeader'
import CallDetailModal from '../components/CallDetailModal'
import AppointmentEditorModal, { type AppointmentEditorResult, type ConflictInfo, type RebookOption } from '../components/AppointmentEditorModal'
import Icon from '../components/Icon'
import { useSalesData } from '../context/SalesDataContext'

const OWN_ID = 'sajat'
const OWN_LIST = [{ id: OWN_ID, name: 'saját hívásaim' }]

function formatTime(value: string) {
  const t = value.split('T')[1]
  return t ? t.slice(0, 5) : '—'
}

function telHref(phone: string) {
  return `tel:${phone.replace(/\s+/g, '')}`
}

// 2026.08.28., 6. kör: szöveg nélküli, kis színes pötty a korábbi szöveges
// pirula helyett (Marci kérésére) — a listanézet ne legyen zsúfolt
function OutcomeDot({ outcome }: { outcome?: SalesCallOutcome }) {
  if (!outcome) return null
  return <span className={`call-outcome-dot call-outcome-dot--${outcome === 'rendben' ? 'success' : 'warning'}`} title={outcome === 'rendben' ? 'rendben' : 'nem jött'} />
}

// a kattintható terület mérete változatlan (2.2rem, ld. .circle-icon-btn),
// de kör-háttér nélkül, csak maga a fogaskerék-ikon (2026.08.28., 6. kör)
function GearButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="circle-icon-btn circle-icon-btn--gear" aria-label="hívás módosítása" onClick={onClick}>
      <Icon src="/icons/ikon_beallitasok.svg" style={{ width: '1.6rem', height: '1.6rem' }} />
    </button>
  )
}

type SubView = 'mai' | 'naptar'

export default function SalesHivasaim() {
  const { salesCalls, setSalesCalls, setClients, removeBooking, today } = useSalesData()
  const [view, setView] = useState<SubView>('mai')
  const [weekOffset, setWeekOffset] = useState(0)
  // hibajavítás/finomítás (2026.09.17., Marci kérésére: a "Pozitív elbírálás"
  // küldése UTÁN a popup NYITVA marad, hogy a gomb megváltozott — kiküldve,
  // letiltott — állapota LÁTHATÓ legyen, ld. lent handleAccept) — emiatt a
  // modifyingCall NEM egy befagyott PILLANATKÉP (a régi `useState<SalesCall
  // | null>` a hívás objektumot magát tárolta volna, ami a küldés utáni
  // állapotváltozást NEM tükrözte volna), hanem csak az ID, a tényleges
  // hívás-objektumot MINDEN renderkor frissen, a `salesCalls`-ból olvassuk ki.
  const [modifyingCallId, setModifyingCallId] = useState<string | null>(null)
  const modifyingCall = modifyingCallId ? salesCalls.find((c) => c.id === modifyingCallId) ?? null : null
  const [previewCall, setPreviewCall] = useState<SalesCall | null>(null)
  // egy üres sávra kattintva nyílik meg, új hívás/időpont felvételéhez a
  // saját naptárban (2026.08.28., 6. kör, Marci kérésére)
  const [creatingAt, setCreatingAt] = useState<{ dateISO: string; hour: number } | null>(null)

  const weekStart = addDays(getMondayOf(today), weekOffset * 7)
  const todayISO = formatISODate(today)
  const todaysCalls = salesCalls.filter((c) => c.callTime.startsWith(todayISO))

  // "átfoglalás" (2026.12.14., Marci kérésére): a "név" legördülőben a mai
  // hívások emberei — személyenként (e-mail + név) csak a LEGUTÓBBI
  // foglalásuk, hogy egy már egyszer átfoglalt ügyfél a helyes (következő)
  // sorszámot kapja, és ne szerepeljen kétszer.
  const rebookOptions: RebookOption[] = Object.values(
    todaysCalls.reduce<Record<string, SalesCall>>((acc, call) => {
      const key = `${call.email.toLowerCase()}|${call.name}`
      const prev = acc[key]
      if (!prev || (call.foglalasSorszam ?? 1) > (prev.foglalasSorszam ?? 1)) acc[key] = call
      return acc
    }, {})
  )
    .sort((a, b) => a.callTime.localeCompare(b.callTime))
    .map((call) => ({
      id: call.id,
      label: `${formatTime(call.callTime)} – ${hivasNev(call)}`,
      name: call.name,
      email: call.email,
      phone: call.phone,
    }))

  function findCallAt(dateISO: string, hour: number) {
    return salesCalls.find((c) => c.callTime.startsWith(`${dateISO}T${String(hour).padStart(2, '0')}`))
  }

  // egy üres óra itt NEM "szabad" (a "szabad" jelzés a GYT naptárában egy
  // ténylegesen meghirdetett, létrehozott időpontot jelent, ami jelzi, hova
  // TEHET időpontot a sales — ld. GytNaptar.tsx) — a SALES saját hívás-
  // naplójában nincs ilyen előre meghirdetett készlet, ezért egy üres óra
  // egyszerűen üres (fehér) marad, `status` nélkül, akárcsak a GYT naptárában
  // egy még nem meghirdetett óra. Kattintható marad, csak az `onEmptySlotClick`
  // nyitja rá a létrehozó popupot, nem az `onFreeSlotClick` (2026.09.02.,
  // Marci korrekciójára — korábban minden üres óra "szabad"-ként, tömören
  // narancssárgán jelent meg, ami a teljes rácsot befestette).
  function getOwnSlot(_id: string, dateISO: string, hour: number): TimeSlot {
    const match = findCallAt(dateISO, hour)
    if (!match) return { hour }
    const minute = Number(match.callTime.split(':')[1])
    // a "Név 2" formát a naptár `alkalomSorszam` módja "Név 2."-ként, külön,
    // sosem levágott sorszámmal jeleníti meg.
    return { hour, status: 'foglalt', label: match.foglalasSorszam ? `${match.name} ${match.foglalasSorszam}` : match.name, minute }
  }

  // színkód a saját naptárban (2026.08.28., Marci kérésére): sárga, ha a
  // hívást a módosító popupon "nem jött"-re állítottuk; a jelenlegi (alap,
  // sagegray) szín minden más MÚLTBELI időpontnál; türkiz (a márka elsődleges
  // színe) minden JÖVŐBELI időpontnál. A sorrend fontos: a sárga megelőzi a
  // múlt/jövő megkülönböztetést, mert egy "nem jött" jelölés mindig erősebb.
  // Technikai megjegyzés (2026.08.28., 7. kör): a GytWeeklyCalendar SlotBlock-ja
  // a "szabad" státusznál a `solid`, "foglalt"-nál a `tint` mezőt olvassa ki
  // (ld. ott a fordított logikát a GYT-kapacitás-nézet élénkítéséhez) — itt,
  // a "saját naptár" szemantikus (nem kapacitás-) színezésénél ez a
  // megkülönböztetés nem releváns, ezért mindkét mezőbe UGYANAZT az egy
  // szándékolt színt adjuk vissza, státusztól függetlenül helyesen jelenjen meg.
  function getOwnSlotColor(_id: string, dateISO: string, hour: number) {
    const match = findCallAt(dateISO, hour)
    if (!match) {
      // sosem jelenik meg ténylegesen — `getOwnSlot` üres órára `status`
      // nélküli sávot ad vissza, a GytWeeklyCalendar pedig csak akkor
      // színez, ha van `status` (ld. SlotBlock `if (!status) return null`).
      return { solid: 'transparent', tint: 'transparent' }
    }
    if (match.outcome === 'nem_jelent_meg') {
      const yellow = 'var(--macos-yellow)'
      // sárga háttéren navy szöveg (kontraszt-ellenőrzés, 2026.12.04.: a fehér ~1,6:1 volt)
      return { solid: yellow, tint: yellow, textSolid: 'var(--navy)', textTint: 'var(--navy)' }
    }
    const slotStart = new Date(`${dateISO}T${String(hour).padStart(2, '0')}:00`)
    if (slotStart.getTime() < today.getTime()) {
      const past = gytColorVar(OWN_ID)
      // világos módban fehér, sötét módban navy szöveg (a sötét módú világos szürkészöldön a fehér olvashatatlan volt)
      return { solid: past, tint: past, textSolid: 'var(--color-primary-contrast)', textTint: 'var(--color-primary-contrast)' }
    }
    const future = 'var(--color-primary)'
    // világos módban teal + fehér, sötét módban menta + navy (kontraszt-ellenőrzés, 2026.12.04.)
    return { solid: future, tint: future, textSolid: 'var(--color-primary-contrast)', textTint: 'var(--color-primary-contrast)' }
  }

  // a következő átfoglalási sorszám: az adott személy (e-mail + név) eddigi
  // legnagyobb sorszáma + 1 (az eredeti hívás 1-nek számít) — így akkor is
  // helyes, ha ugyanazt az eredeti hívást kétszer foglalják át.
  function kovetkezoSorszam(eredeti: SalesCall) {
    const kulcs = `${eredeti.email.toLowerCase()}|${eredeti.name}`
    const max = salesCalls
      .filter((c) => `${c.email.toLowerCase()}|${c.name}` === kulcs)
      .reduce((m, c) => Math.max(m, c.foglalasSorszam ?? 1), 1)
    return max + 1
  }

  function handleCreateCall(data: AppointmentEditorResult) {
    const id = `${Date.now()}`
    const eredeti = data.rebookOfId ? salesCalls.find((c) => c.id === data.rebookOfId) : undefined
    setSalesCalls((prev) => [
      ...prev,
      {
        id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        note: data.note || undefined,
        callTime: `${data.dateISO}T${String(data.hour).padStart(2, '0')}:${String(data.minute).padStart(2, '0')}`,
        status: 'var_gyt_re',
        ...(eredeti ? { foglalasSorszam: kovetkezoSorszam(eredeti), atfoglaltHivasId: eredeti.id } : {}),
      },
    ])
    setCreatingAt(null)
  }

  // "call" módban ütközés csak FIGYELMEZTETÉS (felülbírálható) — az órás
  // rács-sáv szerint nézzük, van-e már hívás ugyanabban az órában, a perc
  // nem számít bele (a rács maga is óránkénti bontású, ld. findCallAt)
  function checkOwnConflict(dateISO: string, hour: number): ConflictInfo | null {
    const match = findCallAt(dateISO, hour)
    return match ? { name: match.name, hour } : null
  }

  function handleSetOutcome(callId: string, outcome: SalesCallOutcome) {
    setSalesCalls((prev) => prev.map((c) => (c.id === callId ? { ...c, outcome } : c)))
  }

  // "Pozitív elbírálás" — nem törlő művelet, csak a lime "új" jelzőt veszi
  // le a hívásról (2026.09.16., Marci kérésére: "ezt lekattintva tűnik el a
  // lime 'új' jelző az üf neve mellől"). A tényleges e-mail-sablon (ld.
  // `positiveTemplate`) küldése itt UI-terv szinten nem jár tényleges
  // e-mail-küldéssel — akárcsak az elutasító sablonoknál (nincs backend).
  // `positiveSent: true` (2026.09.17., Marci kérésére: "utána a pozitív
  // elbírálás gomb ne legyen kattintható, ez legyen rajta: 'visszaigazolás
  // kiküldve'") — a popup NEM zárul be (ld. CallDetailModal.tsx
  // `confirmingAccept` jegyzete), hogy a gomb megváltozott állapota
  // AZONNAL látszódjon, "bezár"-ral kell kilépni.
  function handleAccept(callId: string) {
    setSalesCalls((prev) => prev.map((c) => (c.id === callId ? { ...c, isNew: false, positiveSent: true } : c)))
  }

  // piros gomb: ha a hívás már foglalt GYT-időponttal járt, azt a naptár-
  // sávot és a belőle létrehozott ügyfelet is töröljük — nem maradhat "árva"
  // foglalás egy elutasított hívás mögött. UGYANEZ a függvény szolgálja ki
  // a CallDetailModal `onReject` (elutasító sablon) ÉS `onDelete` (saját
  // hívás sima törlése, ld. ott az `isOwnCall` jegyzetét) propját is — a
  // tényleges takarítás mindkét esetben azonos, csak a felhasználói felület
  // (van-e sablon-választás) különbözik.
  function handleReject(call: SalesCall) {
    if (call.assignedGytId && call.assignedStart && call.assignedClientId) {
      const [dateISO, hm] = call.assignedStart.split('T')
      removeBooking(call.assignedGytId, dateISO, Number(hm.split(':')[0]))
      setClients((prev) => prev.filter((c) => c.id !== call.assignedClientId))
    }
    setSalesCalls((prev) => prev.filter((c) => c.id !== call.id))
    setModifyingCallId(null)
  }

  return (
    <section className="py-3 py-lg-5">
      {/* a naptár-nézet a teljes rendelkezésre álló szélességet használja
         (2026.08.28., 7. kör, Marci kérésére — csak minimális szélső margóval),
         a "mai hívások" lista viszont megtartja az olvasható max-szélességet */}
      <div className="container-fluid" style={{ maxWidth: view === 'naptar' ? undefined : 900 }}>
        {/* mobilon a cím+fülváltó fixen a tetején marad, csak alatta (a
           tájékoztató szöveg és a lista/naptár) görget — ugyanaz a minta,
           mint a GYT "ügyfeleim"/"videókiosztás" oldalán (2026.09.02.,
           Marci kérésére, minden fiókra kiterjesztve). */}
        <div className="mobile-sticky-header">
          <div className="app-page-header mb-3">
            <h1 className="app-page-title mb-0">hívásaim</h1>
          </div>

          <div className="auth-tabs mb-3">
            <button type="button" className={`auth-tab ${view === 'mai' ? 'active' : ''}`} onClick={() => setView('mai')}>
              mai hívások
            </button>
            <button type="button" className={`auth-tab ${view === 'naptar' ? 'active' : ''}`} onClick={() => setView('naptar')}>
              naptár
            </button>
          </div>
        </div>

        <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>
          az időpontfoglalón keresztül érkező sales-hívások — a gyógytornászhoz rendeléshez a "hozzárendelések" oldal "adatok importálása" gombjával hozhatod be egy hívás adatait.
        </p>

        {view === 'mai' && (
          <div className="card-fyb">
            <div
              className="call-row-grid pb-2 mb-1 small fw-bold text-uppercase"
              style={{ color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border)' }}
            >
              <span>időpont</span>
              <span>ügyfél</span>
              <span>email</span>
              <span>telefon</span>
              <span>állapot</span>
              <span />
            </div>

            {todaysCalls.length === 0 ? (
              <p className="mb-0 text-center" style={{ color: 'var(--color-text-muted)' }}>ma nincs hívás.</p>
            ) : (
              todaysCalls.map((call) => (
                <CallRow key={call.id} call={call} onModify={() => setModifyingCallId(call.id)} />
              ))
            )}
          </div>
        )}

        {view === 'naptar' && (
          <div className="card-fyb gyt-cal-card-mobile">
            <WeekNavHeader weekOffset={weekOffset} setWeekOffset={setWeekOffset} weekStart={weekStart} />

            <GytWeeklyCalendar
              weekStart={weekStart}
              today={today}
              gytList={OWN_LIST}
              selectedGytId={OWN_ID}
              getSlot={getOwnSlot}
              getSlotColor={getOwnSlotColor}
              alkalomSorszam
              onBookedSlotClick={(_gytId, dateISO, hour) => {
                const match = findCallAt(dateISO, hour)
                if (match) setPreviewCall(match)
              }}
              onEmptySlotClick={(_gytId, _gytName, dateISO, hour) => setCreatingAt({ dateISO, hour })}
            />
          </div>
        )}

        {previewCall && (
          <div className="modal-backdrop-fyb" onClick={() => setPreviewCall(null)}>
            <div className="modal-fyb card-fyb" onClick={(e) => e.stopPropagation()}>
              <h2 className="h6 mb-3">{formatTime(previewCall.callTime)}</h2>
              <p className="fw-bold mb-1">{hivasNev(previewCall)}</p>
              <p className="small mb-3" style={{ color: 'var(--color-text-muted)' }}>{previewCall.phone}</p>
              <div className="d-flex justify-content-between align-items-center">
                <button type="button" className="btn-fyb btn-fyb-ghost" onClick={() => setPreviewCall(null)}>bezár</button>
                <GearButton
                  onClick={() => {
                    setModifyingCallId(previewCall.id)
                    setPreviewCall(null)
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {modifyingCall && (
          <CallDetailModal
            call={modifyingCall}
            onClose={() => setModifyingCallId(null)}
            onSetOutcome={(outcome) => handleSetOutcome(modifyingCall.id, outcome)}
            onReject={() => handleReject(modifyingCall)}
            onAccept={() => handleAccept(modifyingCall.id)}
            onDelete={() => handleReject(modifyingCall)}
          />
        )}

        {creatingAt && (
          <AppointmentEditorModal
            mode="call"
            isEditing={false}
            initial={{ dateISO: creatingAt.dateISO, hour: creatingAt.hour }}
            checkConflict={checkOwnConflict}
            onSave={handleCreateCall}
            onClose={() => setCreatingAt(null)}
            rebookOptions={rebookOptions}
          />
        )}
      </div>
    </section>
  )
}

function CallRow({ call, onModify }: { call: SalesCall; onModify: () => void }) {
  const assigned = call.status === 'hozzarendelve'
  return (
    <div className="py-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
      <div className="call-row-grid">
        {/* az időpontra kattintva is megnyílik a hívás-részletek popup —
           ugyanaz a cél, mint a fogaskerék gombnak (2026.09.16., Marci
           kérésére: "a Calendly-ben megadott válaszokat látnunk kell az
           időpontra kattintva"). */}
        <button type="button" className="call-row-time call-row-time--btn" onClick={onModify}>
          {formatTime(call.callTime)}
        </button>
        <span className="fw-bold d-flex align-items-center gap-2">
          {hivasNev(call)}
          {call.isNew && <span className="new-client-badge">új</span>}
        </span>
        <span className="small" style={{ color: 'var(--color-text-muted)' }}>{call.email}</span>
        <a href={telHref(call.phone)} className="small" style={{ color: 'var(--color-primary)' }}>{call.phone}</a>
        <span className="d-flex align-items-center gap-2 flex-wrap">
          <span className="small" style={{ color: 'var(--color-text-muted)' }}>
            {assigned ? `gyt: ${call.assignedGyt}` : 'nincs kiosztva'}
          </span>
          <OutcomeDot outcome={call.outcome} />
        </span>
        <GearButton onClick={onModify} />
      </div>

      {/* mobil sor — nagy időpont vezeti a sort, a jobb szélen a fogaskerék
         (módosítás) kör-gomb (2026.08.28., 4. kör: a "+" foglalás-gomb
         eltávolítva — a GYT-hez rendelés innentől kizárólag a
         "hozzárendelések" oldal "adatok importálása" funkciójával megy) */}
      <div className="d-lg-none">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <button type="button" className="call-row-time call-row-time--btn" onClick={onModify}>
            {formatTime(call.callTime)}
          </button>
          <GearButton onClick={onModify} />
        </div>
        <span className="fw-bold d-flex align-items-center gap-2">
          {hivasNev(call)}
          {call.isNew && <span className="new-client-badge">új</span>}
        </span>
        <span className="small d-block" style={{ color: 'var(--color-text-muted)' }}>{call.email}</span>
        <a href={telHref(call.phone)} className="small d-block" style={{ color: 'var(--color-primary)' }}>{call.phone}</a>
        <div className="mt-2 d-flex align-items-center gap-2 flex-wrap">
          <span className="small" style={{ color: 'var(--color-text-muted)' }}>
            {assigned ? `gyt: ${call.assignedGyt}` : 'nincs kiosztva'}
          </span>
          <OutcomeDot outcome={call.outcome} />
        </div>
      </div>
    </div>
  )
}
