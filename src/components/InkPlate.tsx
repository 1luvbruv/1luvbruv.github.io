import type { ArtSectionId } from '../data/ink.ts'
import { IndexMark } from './IndexMark.tsx'

type InkPlateProps = {
  kind: ArtSectionId
  title: string
  index: number
  of: number
}

export function InkPlate({ kind, title, index, of }: InkPlateProps) {
  return (
    <figure className={`plate plate-${kind}`}>
      <div className="plate-frame">
        <svg
          className="plate-art"
          viewBox="0 0 320 320"
          role="img"
          aria-label={`${title} — reserved risograph plate`}
        >
          {kind === 'memes' ? null : (
            <rect width="320" height="320" fill="var(--ink-char)" />
          )}
          {kind === 'portraits' ? <PortraitsMark /> : null}
          {kind === 'cartoons' ? <CartoonMark /> : null}
          {kind === 'memes' ? <MemesMark /> : null}
        </svg>
      </div>
      <figcaption className="plate-cap">
        <span>Plate</span>
        <IndexMark n={index} of={of} />
      </figcaption>
    </figure>
  )
}

function PortraitsMark() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="160" cy="168" r="92" stroke="var(--ink-crimson)" strokeWidth="18" />
      <circle cx="160" cy="168" r="58" stroke="var(--ink-gold)" strokeWidth="10" />
      <path
        d="M214 86 268 54 252 118Z"
        fill="var(--ink-cobalt)"
        stroke="none"
      />
      <path
        d="M160 118c8 22 8 40 0 62"
        stroke="var(--ink-gold)"
        strokeWidth="8"
      />
      <circle cx="160" cy="196" r="10" fill="var(--ink-gold)" stroke="none" />
      <path
        d="M96 236c22 28 106 28 128 0"
        stroke="#f3efe6"
        strokeWidth="7"
      />
    </g>
  )
}

function CartoonMark() {
  return (
    <g fill="none" strokeLinecap="square" strokeLinejoin="miter">
      <path
        d="M36 168h70l24-40 28 78 26-54 22 36h78"
        stroke="var(--ink-cobalt)"
        strokeWidth="16"
      />
      <circle cx="248" cy="88" r="28" fill="#f3efe6" stroke="none" />
      <circle cx="248" cy="88" r="12" fill="var(--ink-char)" stroke="none" />
      <path
        d="M214 70l68-28M282 106l34 20"
        stroke="var(--ink-gold)"
        strokeWidth="8"
      />
      <circle cx="96" cy="236" r="36" stroke="var(--ink-crimson)" strokeWidth="10" />
    </g>
  )
}

function MemesMark() {
  return (
    <g fill="none" strokeLinecap="round">
      <circle cx="160" cy="160" r="54" stroke="var(--ink-crimson)" strokeWidth="16" />
      <path
        d="M160 72v176M72 160h176"
        stroke="var(--fg)"
        strokeWidth="6"
        opacity="0.28"
      />
    </g>
  )
}
