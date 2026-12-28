import { useCallback, useEffect, useRef, useState } from 'react'
import { CreditsBlock } from '../components/CreditsBlock.tsx'
import { IndexMark } from '../components/IndexMark.tsx'
import type { CreditRef } from '../data/catalog.ts'
import {
  renderAsciiArt,
  getRandomPhrase,
  STYLE_LABELS,
  FILL_OPTIONS,
  type AsciiStyle,
  type FrameStyle,
  type Spacing,
  type AsciiSettings,
} from '../lib/asciiArt.ts'

type AsciiArtStageProps = {
  itemIndex: number
  itemCount: number
  credits?: CreditRef[]
}

const STYLES: AsciiStyle[] = [
  'block',
  'shadow',
  'banner',
  'slant',
  'box',
  'dots',
  'double',
  'stencil',
]

const FRAME_OPTIONS: { value: FrameStyle; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'single', label: 'Single' },
  { value: 'double', label: 'Double' },
  { value: 'pirate', label: 'Pirate' },
]

const SPACING_OPTIONS: { value: Spacing; label: string }[] = [
  { value: 'tight', label: 'Tight' },
  { value: 'normal', label: 'Normal' },
  { value: 'wide', label: 'Wide' },
]

const DEFAULT_SETTINGS: AsciiSettings = {
  text: '314R8ED',
  style: 'block',
  frame: 'none',
  fill: '',
  spacing: 'normal',
}

export function AsciiArtStage({
  itemIndex,
  itemCount,
  credits,
}: AsciiArtStageProps) {
  const [settings, setSettings] = useState<AsciiSettings>(DEFAULT_SETTINGS)
  const [copied, setCopied] = useState(false)
  const [output, setOutput] = useState('')
  const preRef = useRef<HTMLPreElement>(null)
  const copyTimeoutRef = useRef<number>(0)

  useEffect(() => {
    const result = renderAsciiArt(settings)
    setOutput(result)
  }, [settings])

  const patch = useCallback((partial: Partial<AsciiSettings>) => {
    setSettings((current) => ({ ...current, ...partial }))
  }, [])

  const handleCopy = useCallback(async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      window.clearTimeout(copyTimeoutRef.current)
      copyTimeoutRef.current = window.setTimeout(() => setCopied(false), 1500)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = output
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      window.clearTimeout(copyTimeoutRef.current)
      copyTimeoutRef.current = window.setTimeout(() => setCopied(false), 1500)
    }
  }, [output])

  const handleRandomize = useCallback(() => {
    patch({ text: getRandomPhrase() })
  }, [patch])

  useEffect(() => {
    return () => {
      window.clearTimeout(copyTimeoutRef.current)
    }
  }, [])

  return (
    <article className="folio ascii-stage">
      <div className="sheet-head">
        <p className="folio-section">314R8ED ideas</p>
        <IndexMark n={itemIndex} of={itemCount} className="sheet-index" />
      </div>
      <p className="folio-kicker">05 — live</p>
      <h1 className="folio-title">ASCII Art Generator</h1>
      <p className="folio-deck">
        Type text to generate ASCII art. Supports A-Z, 0-9, spaces, and common
        punctuation. Pure TypeScript, no network calls.
      </p>

      <div className="ascii-controls">
        <div className="ascii-input-row">
          <input
            type="text"
            className="ascii-input"
            value={settings.text}
            onChange={(e) => patch({ text: e.target.value })}
            placeholder="Type here..."
            maxLength={40}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            className="ascii-btn ascii-btn-random"
            onClick={handleRandomize}
            aria-label="Random phrase"
          >
            Shuffle
          </button>
        </div>

        <div className="ascii-option-group">
          <span className="ascii-option-label">Style</span>
          <div className="ascii-pills">
            {STYLES.map((s) => (
              <button
                key={s}
                type="button"
                className={`ascii-pill${settings.style === s ? ' is-active' : ''}`}
                onClick={() => patch({ style: s })}
              >
                {STYLE_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        <div className="ascii-option-row">
          <div className="ascii-option-group ascii-option-inline">
            <span className="ascii-option-label">Frame</span>
            <div className="ascii-pills">
              {FRAME_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`ascii-pill${settings.frame === opt.value ? ' is-active' : ''}`}
                  onClick={() => patch({ frame: opt.value })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ascii-option-group ascii-option-inline">
            <span className="ascii-option-label">Spacing</span>
            <div className="ascii-pills">
              {SPACING_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`ascii-pill${settings.spacing === opt.value ? ' is-active' : ''}`}
                  onClick={() => patch({ spacing: opt.value })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ascii-option-group ascii-option-inline">
            <span className="ascii-option-label">Fill</span>
            <div className="ascii-pills">
              {FILL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`ascii-pill${settings.fill === opt.value ? ' is-active' : ''}`}
                  onClick={() => patch({ fill: opt.value })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="ascii-output-wrap">
        <pre ref={preRef} className="ascii-output">
          {output || 'Type something above...'}
        </pre>
        <button
          type="button"
          className={`ascii-btn ascii-btn-copy${copied ? ' is-copied' : ''}`}
          onClick={handleCopy}
          disabled={!output}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <p className="folio-note">
        Eight crisp ASCII styles. Zero external dependencies. All rendering
        happens in your browser with self-contained TypeScript font data.
      </p>
      <p className="folio-meta">
        Built for <code>src/data/catalog.ts</code> — steal, rework, remix.
      </p>
      <CreditsBlock credits={credits} />
    </article>
  )
}
