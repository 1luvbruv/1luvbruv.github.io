import type { CreditRef } from '../data/catalog.ts'

type CreditsBlockProps = {
  credits?: CreditRef[]
}

/** Per-post sources. Renders nothing when the entry has no credits. */
export function CreditsBlock({ credits }: CreditsBlockProps) {
  if (!credits || credits.length === 0) return null

  return (
    <aside className="credits-block" aria-label="Credits and references">
      <p className="credits-label">CREDITS / REFERENCES</p>
      <ul className="credits-list">
        {credits.map((credit, index) => (
          <li key={`${credit.label}-${index}`} className="credits-item">
            {credit.role ? (
              <span className="credits-role">{credit.role}</span>
            ) : null}
            {credit.url ? (
              <a
                className="credits-link"
                href={credit.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {credit.label}
                <span className="credits-out" aria-hidden="true">
                  ↗
                </span>
              </a>
            ) : (
              <span className="credits-name">{credit.label}</span>
            )}
            {credit.note ? (
              <span className="credits-note">{credit.note}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </aside>
  )
}
