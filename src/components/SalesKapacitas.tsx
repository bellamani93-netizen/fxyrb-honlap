import { useCalendar } from '../context/CalendarContext'
import { GYT_COLLEAGUES, gytColorVar } from '../data/calendarData'
import { useCapacityRows } from '../hooks/useCapacityRows'
import { MAX_GYT_CAPACITY, formatShortDate, useGytCapacities } from '../lib/capacity'
import CapacityTimeline from './CapacityTimeline'

// SALES "párhuzamos kapacitás" fül (2026.12.04., Marci kérésére): a
// gyógytornászok idővonalai külön dobozokban, egymás alatt. GYT-nként
// beállítható a kapacitás (a párhuzamos AKTÍV ügyfelek száma — az
// utánkövetés nem foglal helyet), és ehhez képest látszik a szabad hely.
// Marci 2. köre: kevesebb adat — csak "aktív / kapacitás" és a szabad hely;
// a következő felszabaduló hely dátuma csak betelt állapotban jelenik meg.

function GytCapacityCard({ gytId, name, capacity, onCapacityChange }: { gytId: string; name: string; capacity: number; onCapacityChange: (v: number) => void }) {
  const { today } = useCalendar()
  const rows = useCapacityRows(gytId)
  const active = rows.filter((r) => r.status === 'aktiv')
  const free = capacity - active.length
  // a legkorábban záruló aktív együttműködés — ekkor szabadul fel a következő hely
  const nextRelease = [...active].sort((a, b) => a.activeEnd.getTime() - b.activeEnd.getTime())[0]
  const inputId = `cap-input-${gytId}`

  return (
    <div className="card-fyb mb-3">
      <div className="cap-gyt-head">
        {/* Marci 5. köre: a név mellett elsőként a szabad hely, a többi adat jobbra rendezve */}
        <div className="d-flex align-items-center flex-wrap gap-2 gap-sm-3">
          <h2 className="h6 mb-0 d-flex align-items-center gap-2">
            <span className="auth-tab-color-dot" style={{ backgroundColor: gytColorVar(gytId) }} aria-hidden="true" />
            {name}
          </h2>
          {free > 0 ? (
            <span className="small">
              szabad hely: <strong>{free}</strong>
            </span>
          ) : (
            <span className="small cap-free--zero">
              betelt{nextRelease ? ` · ${formatShortDate(nextRelease.activeEnd)}-tól szabadul hely` : ''}
            </span>
          )}
        </div>
        <div className="d-flex align-items-center gap-3 small">
          <span>
            aktív: <strong>{active.length}</strong>
          </span>
          <span className="d-flex align-items-center gap-2">
            <label htmlFor={inputId} className="mb-0">
              kapacitás
            </label>
            <input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_GYT_CAPACITY}
              className="form-control form-control-sm cap-capacity-input"
              value={capacity}
              onChange={(e) => {
                // üresre törlés közben ne ugorjon 0-ra (gépelés alatt)
                if (e.target.value === '') return
                const v = Number(e.target.value)
                if (Number.isFinite(v)) onCapacityChange(v)
              }}
            />
          </span>
        </div>
      </div>

      <CapacityTimeline rows={rows} today={today} ariaLabel={`${name} ügyfeleinek idővonala`} emptyText="még nincs befizetett ügyfele." />
    </div>
  )
}

export default function SalesKapacitas() {
  const { capacityOf, setCapacity } = useGytCapacities()
  return (
    <div>
      <p className="small mb-3" style={{ color: 'var(--color-text-muted)' }}>
        kapacitás: a párhuzamos aktív ügyfelek száma (az utánkövetés nem foglal helyet).
      </p>
      {GYT_COLLEAGUES.map((g) => (
        <GytCapacityCard key={g.id} gytId={g.id} name={g.name} capacity={capacityOf(g.id)} onCapacityChange={(v) => setCapacity(g.id, v)} />
      ))}
    </div>
  )
}
