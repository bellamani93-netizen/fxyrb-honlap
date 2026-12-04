import { useCalendar } from '../context/CalendarContext'
import { GYT_COLLEAGUES, gytColorVar } from '../data/calendarData'
import { useCapacityRows } from '../hooks/useCapacityRows'
import { MAX_GYT_CAPACITY, formatShortDate, useGytCapacities } from '../lib/capacity'
import CapacityTimeline from './CapacityTimeline'

// SALES "párhuzamos kapacitás" fül (2026.12.04., Marci kérésére): a
// gyógytornászok idővonalai külön dobozokban, egymás alatt. GYT-nként
// beállítható a kapacitás (a párhuzamos AKTÍV ügyfelek száma — az
// utánkövetés nem foglal helyet), és ehhez képest látszik a szabad hely,
// valamint hogy mikor szabadul fel a következő.

function GytCapacityCard({ gytId, name, capacity, onCapacityChange }: { gytId: string; name: string; capacity: number; onCapacityChange: (v: number) => void }) {
  const { today } = useCalendar()
  const rows = useCapacityRows(gytId)
  const active = rows.filter((r) => r.status === 'aktiv')
  const followUp = rows.filter((r) => r.status === 'utankovetes').length
  const free = capacity - active.length
  // a legkorábban záruló aktív együttműködés — ekkor szabadul fel a következő hely
  const nextRelease = [...active].sort((a, b) => a.activeEnd.getTime() - b.activeEnd.getTime())[0]
  const inputId = `cap-input-${gytId}`

  return (
    <div className="card-fyb mb-4">
      <div className="cap-gyt-head">
        <h2 className="h5 mb-0 d-flex align-items-center gap-2">
          <span className="auth-tab-color-dot" style={{ backgroundColor: gytColorVar(gytId) }} aria-hidden="true" />
          {name}
        </h2>
        <div className="d-flex align-items-center gap-2">
          <label htmlFor={inputId} className="small fw-bold mb-0">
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
          <span className="small" style={{ color: 'var(--color-text-muted)' }}>
            párhuzamos aktív ügyfél
          </span>
        </div>
      </div>

      <div className="cap-gyt-stats mb-3">
        <span>
          <span className="cap-stat-num">{active.length}</span>aktív
        </span>
        <span className={free <= 0 ? 'cap-free--zero' : undefined}>
          <span className="cap-stat-num">{Math.max(0, free)}</span>
          {free <= 0 ? 'szabad hely — betelt' : 'szabad hely'}
          {free < 0 && ` (${-free} fővel túllépve)`}
        </span>
        <span>
          <span className="cap-stat-num">{followUp}</span>utánkövetésben
        </span>
        {nextRelease && (
          <span style={{ color: 'var(--color-text-muted)' }}>
            következő hely felszabadul: <strong style={{ color: 'var(--color-text)' }}>{formatShortDate(nextRelease.activeEnd)}</strong> ({nextRelease.client.name})
          </span>
        )}
      </div>

      <CapacityTimeline rows={rows} today={today} ariaLabel={`${name} ügyfeleinek idővonala`} emptyText="még nincs befizetett ügyfele." />
    </div>
  )
}

export default function SalesKapacitas() {
  const { capacityOf, setCapacity } = useGytCapacities()
  return (
    <div>
      <p className="mb-3" style={{ color: 'var(--color-text-muted)' }}>
        a gyógytornászok befizetett ügyfelei idővonalon: 10 hét aktív együttműködés, utána 14 hét utánkövetés. A kapacitás a párhuzamos aktív ügyfelek
        száma; az utánkövetés nem foglal helyet.
      </p>
      {GYT_COLLEAGUES.map((g) => (
        <GytCapacityCard key={g.id} gytId={g.id} name={g.name} capacity={capacityOf(g.id)} onCapacityChange={(v) => setCapacity(g.id, v)} />
      ))}
    </div>
  )
}
