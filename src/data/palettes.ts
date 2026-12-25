export type Palette = {
  id: string
  name: string
  swatch: string
  bg: string
  bg2: string
  fg: string
  muted: string
  accent: string
  dark: boolean
  kingdom: string
  kingdomMid: string
  kingdomIvory: string
}

const LIGHT_INK = '#2b2a27'
const LIGHT_MUTED = '#3f3e3a'
const LIGHT_KINGDOM = {
  kingdom: '#1e245e',
  kingdomMid: '#252c70',
  kingdomIvory: '#f0eff7',
} as const

export const PALETTES: Palette[] = [
  {
    id: 'b',
    name: 'B softer',
    swatch: '#eeebe4',
    bg: '#eeebe4',
    bg2: '#e3dfd6',
    fg: LIGHT_INK,
    muted: LIGHT_MUTED,
    accent: LIGHT_INK,
    dark: false,
    ...LIGHT_KINGDOM,
  },
  {
    id: 'gray-stone',
    name: 'gray stone',
    swatch: '#d9d6ce',
    bg: '#d9d6ce',
    bg2: '#cdc9c0',
    fg: LIGHT_INK,
    muted: LIGHT_MUTED,
    accent: LIGHT_INK,
    dark: false,
    ...LIGHT_KINGDOM,
  },
  {
    id: 'concrete',
    name: 'concrete',
    swatch: '#c4c1b9',
    bg: '#c4c1b9',
    bg2: '#b5b2aa',
    fg: LIGHT_INK,
    muted: LIGHT_MUTED,
    accent: LIGHT_INK,
    dark: false,
    ...LIGHT_KINGDOM,
  },
  {
    id: 'charcoal',
    name: 'charcoal',
    swatch: '#2b2a27',
    bg: '#2b2a27',
    bg2: '#1f1e1c',
    fg: '#eae8e1',
    muted: '#c4c1b8',
    accent: '#eae8e1',
    dark: true,
    kingdom: '#8a92e6',
    kingdomMid: '#a3a9ee',
    kingdomIvory: '#17171a',
  },
  {
    id: 'ink',
    name: 'ink',
    swatch: '#17171a',
    bg: '#17171a',
    bg2: '#101012',
    fg: '#eae8e1',
    muted: '#c4c1b8',
    accent: '#eae8e1',
    dark: true,
    kingdom: '#9aa2ea',
    kingdomMid: '#b3b8f0',
    kingdomIvory: '#17171a',
  },
]

export const DEFAULT_PALETTE_ID = 'b'
export const PALETTE_STORAGE_KEY = 'rrrtfolio-palette-v3'
const RETIRED_PALETTE_IDS = new Set(['e', 'stone'])

export function getPalette(id: string | null | undefined): Palette {
  if (!id || RETIRED_PALETTE_IDS.has(id)) {
    return PALETTES.find((palette) => palette.id === DEFAULT_PALETTE_ID) ?? PALETTES[0]
  }
  return (
    PALETTES.find((palette) => palette.id === id) ??
    PALETTES.find((palette) => palette.id === DEFAULT_PALETTE_ID) ??
    PALETTES[0]
  )
}

export function applyPalette(palette: Palette): void {
  const root = document.documentElement
  root.dataset.palette = palette.id
  if (palette.dark) root.dataset.theme = 'dark'
  else delete root.dataset.theme
  root.style.setProperty('--paper-raw', palette.bg)
  root.style.setProperty('--paper-2', palette.bg2)
  root.style.setProperty('--ink-raw', palette.fg)
  root.style.setProperty('--muted', palette.muted)
  root.style.setProperty('--accent', palette.accent)
  root.style.setProperty('--ink-kingdom', palette.kingdom)
  root.style.setProperty('--ink-kingdom-mid', palette.kingdomMid)
  root.style.setProperty('--ink-kingdom-ivory', palette.kingdomIvory)
}

export function readStoredPaletteId(): string {
  try {
    const stored = localStorage.getItem(PALETTE_STORAGE_KEY)
    const palette = getPalette(stored)
    if (stored && stored !== palette.id) {
      localStorage.setItem(PALETTE_STORAGE_KEY, palette.id)
    }
    return palette.id
  } catch {
    return DEFAULT_PALETTE_ID
  }
}

export function storePaletteId(id: string): void {
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, getPalette(id).id)
  } catch {
    /* ignore quota / private mode */
  }
}
