import type { WrapSettings } from '../lib/textWrap.ts'

type ControlDrawerProps = {
  open: boolean
  onToggle: () => void
  settings: WrapSettings
  onChange: (patch: Partial<WrapSettings>) => void
  defaultText: string
}

export function ControlDrawer({
  open,
  onToggle,
  settings,
  onChange,
  defaultText,
}: ControlDrawerProps) {
  return (
    <div className={`drawer${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="drawer-toggle"
        onClick={onToggle}
        aria-expanded={open}
      >
        {open ? 'close' : 'tune'}
      </button>
      {open ? (
        <div className="drawer-body">
          <label>
            <span>collider radius</span>
            <input
              type="range"
              min={40}
              max={180}
              value={settings.radius}
              onChange={(event) =>
                onChange({ radius: Number(event.target.value) })
              }
            />
            <span className="drawer-value">{settings.radius}px</span>
          </label>
          <label className="drawer-check">
            <input
              type="checkbox"
              checked={settings.autoDrift}
              onChange={(event) =>
                onChange({ autoDrift: event.target.checked })
              }
            />
            <span>auto-drift</span>
          </label>
          <label>
            <span>font size</span>
            <input
              type="range"
              min={14}
              max={32}
              value={settings.fontSize}
              onChange={(event) => {
                const fontSize = Number(event.target.value)
                const ratio = settings.leading / Math.max(1, settings.fontSize)
                onChange({
                  fontSize,
                  leading: Math.round(fontSize * ratio * 10) / 10,
                })
              }}
            />
            <span className="drawer-value">{settings.fontSize}px</span>
          </label>
          <label>
            <span>leading</span>
            <input
              type="range"
              min={14}
              max={40}
              step={0.5}
              value={settings.leading}
              onChange={(event) =>
                onChange({ leading: Number(event.target.value) })
              }
            />
            <span className="drawer-value">{settings.leading.toFixed(1)}</span>
          </label>
          <label className="drawer-check">
            <input
              type="checkbox"
              checked={settings.inverted}
              onChange={(event) =>
                onChange({ inverted: event.target.checked })
              }
            />
            <span>light / dark invert</span>
          </label>
          <label className="drawer-text">
            <span>custom text</span>
            <textarea
              rows={5}
              value={settings.text}
              onChange={(event) => onChange({ text: event.target.value })}
              onBlur={() => {
                if (!settings.text.trim()) onChange({ text: defaultText })
              }}
            />
          </label>
        </div>
      ) : null}
    </div>
  )
}
