import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_SETTINGS, type BookingSettings } from '../lib/booking'

// A saját időpontfoglaló beállításai (2026.12.04., Marci kérésére) — a SALES
// "időpontfoglaló" oldala írja, a nyilvános /idopontfoglalas oldal olvassa.
// Backend nincs: localStorage, fülek között is szinkronban (storage-esemény),
// így ha a SALES egy másik fülön átír valamit, a foglaló azonnal követi.

const STORAGE_KEY = 'fyb-foglalo-beallitasok'

function load(): BookingSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<BookingSettings>) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

type BookingContextValue = {
  settings: BookingSettings
  updateSettings: (fn: (prev: BookingSettings) => BookingSettings) => void
  resetSettings: () => void
}

const BookingContext = createContext<BookingContextValue | null>(null)

export function BookingProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<BookingSettings>(load)

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEY) setSettings(load())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const updateSettings = useCallback((fn: (prev: BookingSettings) => BookingSettings) => {
    setSettings((prev) => {
      const next = fn(prev)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // memóriában tovább működik
      }
      return next
    })
  }, [])

  const resetSettings = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // nincs teendő
    }
    setSettings(DEFAULT_SETTINGS)
  }, [])

  return <BookingContext.Provider value={{ settings, updateSettings, resetSettings }}>{children}</BookingContext.Provider>
}

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking: hiányzik a BookingProvider')
  return ctx
}
