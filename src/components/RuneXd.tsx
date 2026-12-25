/**
 * Hand-cut angular Latin xD mark.
 * Shows 'xD' by default, swaps to 'Xd' on hover/focus.
 * Tap toggles on touch devices.
 * Uses geometricPrecision and integer coords for crisp rendering.
 */
import { useCallback, useState } from 'react'

type RuneXdProps = {
  className?: string
  width?: number
  height?: number
}

export function RuneXd({
  className = 'rune-xd',
  width = 24,
  height = 12,
}: RuneXdProps) {
  const [toggled, setToggled] = useState(false)
  const [hovered, setHovered] = useState(false)

  const showAlt = toggled || hovered

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === 'touch') {
      e.preventDefault()
      setToggled((v) => !v)
    }
  }, [])

  return (
    <svg
      className={className}
      viewBox="0 0 32 16"
      width={width}
      height={height}
      aria-hidden="true"
      style={{ shapeRendering: 'geometricPrecision' }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={onPointerDown}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={-1}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {showAlt ? (
          <>
            {/* X (capital): full cap-height diagonals */}
            <path d="M2 2L10 14M10 2L2 14" />
            {/* d (small): tall stem + x-height angular bowl */}
            <path d="M18 2V14" />
            <path d="M18 6L23 6L26 9L26 11L23 14L18 14" />
          </>
        ) : (
          <>
            {/* x (small): x-height diagonals, baseline-aligned with D */}
            <path d="M2 6L10 14M10 6L2 14" />
            {/* D (capital): stem + angular bowl, full cap height */}
            <path d="M16 2V14" />
            <path d="M16 2L24 2L28 5L28 11L24 14L16 14" />
          </>
        )}
      </g>
    </svg>
  )
}
