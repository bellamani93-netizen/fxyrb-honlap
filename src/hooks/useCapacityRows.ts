import { useCalendar } from '../context/CalendarContext'
import { useClients } from '../context/ClientsContext'
import { capacityClientsFor, computeCapacityRow, sortCapacityRows, type CapacityRow } from '../lib/capacity'

/** Egy GYT idővonal-sorai: a befizetett, hozzá rendelt ügyfelei, az alkalmak
 * dátumaival (a naptár tényleges konzultációi + a demó-előzmények). Kevés
 * ügyfélről van szó, ezért minden renderben újraszámoljuk — így egy új
 * naptár-foglalás azonnal megjelenik a sávon. */
export function useCapacityRows(gytId: string): CapacityRow[] {
  const { clients } = useClients()
  const { getClientConsultations, today } = useCalendar()
  const rows: CapacityRow[] = []
  for (const c of capacityClientsFor(clients, gytId)) {
    const dates = [...(c.demoConsultationDates ?? []), ...getClientConsultations(c.id).map((k) => k.dateISO)]
    const row = computeCapacityRow(c, dates, today)
    if (row) rows.push(row)
  }
  return sortCapacityRows(rows)
}
