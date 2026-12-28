import { useCallback, useState } from 'react'
import { CreditsBlock } from '../components/CreditsBlock.tsx'
import { IndexMark } from '../components/IndexMark.tsx'
import type { CreditRef } from '../data/catalog.ts'

type XdScrollStageProps = {
  itemIndex: number
  itemCount: number
  credits?: CreditRef[]
}

type RowConfig = {
  tokens: string[]
  direction: 'left' | 'right'
  speed: number
  size: number
  weight: number
  opacity: number
}

const TOKEN_VARIANTS = ['xD', 'Xd']

function generateRow(index: number): RowConfig {
  const direction = index % 2 === 0 ? 'left' : 'right'
  const baseSpeed = 18 + (index % 7) * 6
  const speed = baseSpeed + Math.sin(index * 1.7) * 8

  const sizes = [12, 14, 15, 16, 18, 20, 22, 24, 26, 28]
  const size = sizes[index % sizes.length]

  const weights = [400, 500, 500, 600, 600, 700, 700]
  const weight = weights[index % weights.length]

  const opacities = [0.45, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 1]
  const opacity = opacities[index % opacities.length]

  const tokenCount = 50 + (index % 4) * 8
  const tokens: string[] = []

  const patterns = [
    () => TOKEN_VARIANTS[0],
    () => TOKEN_VARIANTS[1],
    () => TOKEN_VARIANTS[index % 2],
    () => TOKEN_VARIANTS[(index + 1) % 2],
    () => TOKEN_VARIANTS[Math.floor(Math.random() * 2)],
  ]
  const patternFn = patterns[index % patterns.length]

  for (let i = 0; i < tokenCount; i++) {
    tokens.push(patternFn())
  }

  return { tokens, direction, speed, size, weight, opacity }
}

const ROWS: RowConfig[] = Array.from({ length: 19 }, (_, i) => generateRow(i))

export function XdScrollStage({
  itemIndex,
  itemCount,
  credits,
}: XdScrollStageProps) {
  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState<'slow' | 'normal' | 'fast'>('normal')
  const [reversed, setReversed] = useState(false)

  const togglePause = useCallback(() => setPaused((p) => !p), [])
  const toggleReverse = useCallback(() => setReversed((r) => !r), [])

  const speedMultiplier = speed === 'slow' ? 2 : speed === 'fast' ? 0.5 : 1

  return (
    <article className="xd-stage">
      <div className="xd-header">
        <div className="sheet-head">
          <p className="folio-section">314R8ED ideas</p>
          <IndexMark n={itemIndex} of={itemCount} className="sheet-index" />
        </div>
        <p className="folio-kicker">04 — live</p>
        <h1 className="folio-title">xD drift</h1>
      </div>

      <div className="xd-canvas">
        {ROWS.map((row, i) => {
          const actualDirection = reversed
            ? row.direction === 'left'
              ? 'right'
              : 'left'
            : row.direction
          const duration = row.speed * speedMultiplier

          return (
            <div
              key={i}
              className="xd-row"
              style={{
                fontSize: `${row.size}px`,
                fontWeight: row.weight,
                opacity: row.opacity,
                animationDuration: `${duration}s`,
                animationDirection: actualDirection === 'right' ? 'reverse' : 'normal',
                animationPlayState: paused ? 'paused' : 'running',
              }}
            >
              <span className="xd-track">
                {row.tokens.map((t, j) => (
                  <span key={j} className="xd-token">
                    {t}
                  </span>
                ))}
              </span>
              <span className="xd-track" aria-hidden="true">
                {row.tokens.map((t, j) => (
                  <span key={j} className="xd-token">
                    {t}
                  </span>
                ))}
              </span>
            </div>
          )
        })}
      </div>

      <div className="xd-controls">
        <button
          type="button"
          className={`xd-ctrl-btn${paused ? ' is-active' : ''}`}
          onClick={togglePause}
        >
          {paused ? 'Play' : 'Pause'}
        </button>
        <div className="xd-speed-group">
          {(['slow', 'normal', 'fast'] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={`xd-ctrl-btn xd-speed-btn${speed === s ? ' is-active' : ''}`}
              onClick={() => setSpeed(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`xd-ctrl-btn${reversed ? ' is-active' : ''}`}
          onClick={toggleReverse}
        >
          Reverse
        </button>
      </div>
      <CreditsBlock credits={credits} />
    </article>
  )
}
