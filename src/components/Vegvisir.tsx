import { useState } from 'react'

type VegvisirProps = {
  size?: number
}

/** Icelandic vegvísir, hairline stamped-ink. Hover or click reveals xD / Xd. */
export function Vegvisir({ size = 15 }: VegvisirProps) {
  const [wink, setWink] = useState<'off' | 'xD' | 'Xd'>('off')
  const shown = wink === 'off' ? 'xD' : wink

  return (
    <span className={`colophon${wink !== 'off' ? ' is-wink' : ''}`}>
      <button
        type="button"
        className="vegvisir"
        aria-label="Vegvísir, the wayfinder stave"
        title="vegvísir"
        onClick={() =>
          setWink((current) =>
            current === 'off' ? 'xD' : current === 'xD' ? 'Xd' : 'off',
          )
        }
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          aria-hidden="true"
        >
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="square"
            strokeLinejoin="miter"
          >
            <circle cx="32" cy="32" r="2" fill="currentColor" stroke="none" />
            <g>
              <path d="M32 32V11" />
              <path d="M25 18h14" />
              <path d="M27 11 32 6l5 5" />
              <path d="M23 11h4M37 11h4" />
            </g>
            <g transform="rotate(45 32 32)">
              <path d="M32 32V12" />
              <path d="M27 17h10" />
              <path d="M27 12h10" />
              <path d="M32 12V7" />
            </g>
            <g transform="rotate(90 32 32)">
              <path d="M32 32V11" />
              <path d="M26 16h12" />
              <path d="M28 11V7M36 11V7" />
              <path d="M25 7h6M33 7h6" />
            </g>
            <g transform="rotate(135 32 32)">
              <path d="M32 32V12" />
              <path d="M32 18l-6-6M32 18l6-6" />
              <path d="M26 12h12" />
            </g>
            <g transform="rotate(180 32 32)">
              <path d="M32 32V11" />
              <path d="M25 17h14" />
              <path d="M27 11 32 6l5 5" />
              <path d="M24 8h4M36 8h4" />
            </g>
            <g transform="rotate(225 32 32)">
              <path d="M32 32V12" />
              <path d="M27 16h10" />
              <path d="M29 12 32 8l3 4" />
            </g>
            <g transform="rotate(270 32 32)">
              <path d="M32 32V11" />
              <path d="M26 17h12" />
              <path d="M26 11h12" />
              <path d="M29 11V7M35 11V7" />
            </g>
            <g transform="rotate(315 32 32)">
              <path d="M32 32V12" />
              <path d="M28 12h8" />
              <path d="M26 16h12" />
              <path d="M32 12 27 7M32 12l5-5" />
            </g>
          </g>
        </svg>
      </button>
      <span className="xd" aria-hidden={wink === 'off'}>
        {shown}
      </span>
    </span>
  )
}
