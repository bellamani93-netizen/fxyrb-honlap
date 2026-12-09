import { useEffect, useState } from 'react'

// A GYT saját naptárának ("naptáram") személyre szabható színei
// (2026.12.09., Marci kérésére): "A naptári időpontok színe (szabad, terv,
// konzultáció, utánkövetés) legyen személyre szabható, ehhez a standard
// google naptár színekből lehessen választani." Egyeztetés után:
// - 5 beállítható típus: a konzultáció 1. alkalma külön színt kap (mint eddig
//   a lime), a további alkalmak külön;
// - az alapértelmezés a korábbi FixYourBack-színkód marad; mellette a Google
//   Naptár 11 szabványos eseményszíne választható;
// - a választás a böngészőben megmarad (localStorage), mint a téma-váltás.

export type NaptarTipus = 'szabad' | 'terv' | 'elso' | 'konzultacio' | 'utankovetes'

export const NAPTAR_TIPUSOK: { id: NaptarTipus; label: string }[] = [
  { id: 'szabad', label: 'szabad' },
  { id: 'terv', label: 'terv' },
  { id: 'elso', label: 'konzultáció – 1. alkalom' },
  { id: 'konzultacio', label: 'konzultáció – további alkalmak' },
  { id: 'utankovetes', label: 'utánkövetés' },
]

export type SlotSzin = { solid: string; tint: string; textSolid: string; textTint: string }

function szin(bg: string, text: string): SlotSzin {
  return { solid: bg, tint: bg, textSolid: text, textTint: text }
}

/** a korábbi, fix színkód (ld. GytNaptar.tsx története) — ez az "alapértelmezett". */
export const ALAP_SZINEK: Record<NaptarTipus, SlotSzin> = {
  szabad: szin('var(--pale-gray)', 'var(--navy)'),
  terv: szin('rgba(var(--mint-rgb), 0.35)', 'var(--navy)'),
  elso: szin('var(--lime)', 'var(--navy)'),
  konzultacio: szin('var(--mint)', 'var(--navy)'),
  utankovetes: szin('var(--navy)', '#fff'),
}

/** a Google Naptár 11 szabványos eseményszíne, a magyar felületen használt
 * nevükkel. */
export const GOOGLE_SZINEK: { id: string; nev: string; hex: string }[] = [
  { id: 'paradicsom', nev: 'Paradicsom', hex: '#D50000' },
  { id: 'flamingo', nev: 'Flamingó', hex: '#E67C73' },
  { id: 'mandarin', nev: 'Mandarin', hex: '#F4511E' },
  { id: 'banan', nev: 'Banán', hex: '#F6BF26' },
  { id: 'zsalya', nev: 'Zsálya', hex: '#33B679' },
  { id: 'bazsalikom', nev: 'Bazsalikom', hex: '#0B8043' },
  { id: 'pava', nev: 'Páva', hex: '#039BE5' },
  { id: 'afonya', nev: 'Áfonya', hex: '#3F51B5' },
  { id: 'levendula', nev: 'Levendula', hex: '#7986CB' },
  { id: 'szolo', nev: 'Szőlő', hex: '#8E24AA' },
  { id: 'grafit', nev: 'Grafit', hex: '#616161' },
]

function luminance(hex: string): number {
  const ch = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [r, g, b] = ch.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** fehér vagy sötétkék felirat — amelyik jobban olvasható az adott háttéren. */
function szovegSzin(hex: string): string {
  const l = luminance(hex)
  const navyL = luminance('#1A2634')
  const feherKontraszt = 1.05 / (l + 0.05)
  const navyKontraszt = (l + 0.05) / (navyL + 0.05)
  return feherKontraszt >= navyKontraszt ? '#fff' : 'var(--navy)'
}

/** típusonként a választott Google-szín azonosítója; ami nincs benne, az
 * alapértelmezett színt kapja. */
export type NaptarSzinBeallitas = Partial<Record<NaptarTipus, string>>

export function slotSzin(beallitas: NaptarSzinBeallitas, tipus: NaptarTipus): SlotSzin {
  const g = GOOGLE_SZINEK.find((s) => s.id === beallitas[tipus])
  return g ? szin(g.hex, szovegSzin(g.hex)) : ALAP_SZINEK[tipus]
}

const KULCS = 'fyb-gyt-naptar-szinek'

export function useNaptarSzinek() {
  const [beallitas, setBeallitas] = useState<NaptarSzinBeallitas>(() => {
    try {
      return JSON.parse(localStorage.getItem(KULCS) ?? '{}') as NaptarSzinBeallitas
    } catch {
      return {}
    }
  })

  useEffect(() => {
    localStorage.setItem(KULCS, JSON.stringify(beallitas))
  }, [beallitas])

  function valaszt(tipus: NaptarTipus, googleId: string | null) {
    setBeallitas((prev) => {
      const next = { ...prev }
      if (googleId) next[tipus] = googleId
      else delete next[tipus]
      return next
    })
  }

  return { beallitas, valaszt }
}
