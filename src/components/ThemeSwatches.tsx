import { PALETTES } from '../data/palettes.ts'
import { usePalette } from '../hooks/usePalette.ts'

export function ThemeSwatches() {
  const { palette, setPaletteId } = usePalette()

  return (
    <div
      className="theme-swatches"
      role="radiogroup"
      aria-label="Paper theme"
      onClick={(event) => event.stopPropagation()}
    >
      {PALETTES.map((entry) => {
        const on = entry.id === palette.id
        return (
          <button
            key={entry.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={entry.name}
            title={entry.name}
            className={`theme-swatch${on ? ' is-on' : ''}${entry.dark ? ' is-dark' : ''}`}
            style={{ background: entry.swatch }}
            onClick={() => setPaletteId(entry.id)}
          />
        )
      })}
    </div>
  )
}
