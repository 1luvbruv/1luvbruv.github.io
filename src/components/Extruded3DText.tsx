/**
 * Static 3D extruded text visual inspired by Malvah Studio preloader.
 * Large monochrome letterforms with CSS 3D perspective, depth-of-field blur,
 * film grain overlay, and soft glow. Dark frame on all themes.
 */
import { useId, useState } from 'react'

type Extruded3DTextProps = {
  text?: string
  caption?: string
}

export function Extruded3DText({
  text = 'Rrrtfolio',
  caption = 'tot 7 x 70 x',
}: Extruded3DTextProps) {
  const id = useId()
  const filterId = `grain-${id.replace(/:/g, '')}`
  const [hovered, setHovered] = useState(false)

  const tiltX = hovered ? -2 : -8
  const tiltY = hovered ? 3 : 6

  return (
    <div
      className="extruded-3d-frame"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="extruded-3d-scene">
        <div
          className="extruded-3d-perspective"
          style={{
            transform: `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
          }}
        >
          <div className="extruded-3d-blur-top" aria-hidden="true" />
          <div className="extruded-3d-blur-bottom" aria-hidden="true" />

          <div className="extruded-3d-glow" aria-hidden="true">
            {text}
          </div>

          <div className="extruded-3d-layers" aria-hidden="true">
            {Array.from({ length: 12 }).map((_, i) => (
              <span
                key={i}
                className="extruded-3d-shadow-layer"
                style={{
                  transform: `translateZ(${-i * 2}px)`,
                  opacity: 1 - i * 0.07,
                }}
              >
                {text}
              </span>
            ))}
          </div>

          <div className="extruded-3d-text">{text}</div>
        </div>

        <p className="extruded-3d-caption">{caption}</p>
      </div>

      <svg className="extruded-3d-grain" aria-hidden="true">
        <defs>
          <filter id={filterId} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.75"
              numOctaves="4"
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix
              type="saturate"
              values="0"
              in="noise"
              result="mono"
            />
            <feBlend in="SourceGraphic" in2="mono" mode="overlay" />
          </filter>
        </defs>
        <rect
          width="100%"
          height="100%"
          filter={`url(#${filterId})`}
          opacity="0.35"
        />
      </svg>
    </div>
  )
}
