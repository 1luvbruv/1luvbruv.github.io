import { useCallback, useState } from 'react'
import {
  applyPalette,
  getPalette,
  readStoredPaletteId,
  storePaletteId,
  type Palette,
} from '../data/palettes.ts'

export function usePalette(): {
  palette: Palette
  setPaletteId: (id: string) => void
} {
  const [id, setId] = useState(readStoredPaletteId)
  const palette = getPalette(id)

  const setPaletteId = useCallback((next: string) => {
    const chosen = getPalette(next)
    applyPalette(chosen)
    storePaletteId(chosen.id)
    setId(chosen.id)
  }, [])

  return { palette, setPaletteId }
}
