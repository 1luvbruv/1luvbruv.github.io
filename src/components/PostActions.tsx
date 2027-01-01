import { useEffect, useId, useState } from 'react'
import {
  getItem,
  getSection,
  type CreditRef,
  type SectionId,
} from '../data/catalog.ts'
import { useRoute } from '../hooks/useRoute.ts'
import { toHash } from '../lib/route.ts'

const COPIED_MS = 1800

function permalinkFor(sectionId: SectionId, itemId: string): string {
  const hash = toHash(sectionId, itemId)
  return `${window.location.origin}${window.location.pathname}${window.location.search}${hash}`
}

function creditsButtonLabel(credits: CreditRef[]): string {
  if (credits.length === 1) return `REF · ${credits[0].label}`
  return `CREDITS (${credits.length})`
}

async function copyPermalink(url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url)
    return true
  } catch {
    return false
  }
}

/** Share + optional credits toggle for the current post. */
export function PostActions({
  title,
  itemId,
}: {
  title?: string
  itemId?: string
} = {}) {
  const route = useRoute()
  const section = getSection(route.sectionId)
  const item = getItem(section, itemId ?? route.itemId)
  const shareTitle = title ?? item.title
  const shareId = itemId ?? item.id
  const credits = itemId ? [] : (item.credits ?? [])
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const panelId = useId()

  useEffect(() => {
    setOpen(false)
    setCopied(false)
  }, [section.id, item.id, shareId])

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), COPIED_MS)
    return () => window.clearTimeout(timer)
  }, [copied])

  const onShare = async () => {
    const url = permalinkFor(section.id, shareId)
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, url })
        return
      } catch {
        // Unavailable or canceled: fall through to clipboard.
      }
    }
    if (await copyPermalink(url)) setCopied(true)
  }

  return (
    <div className="post-actions">
      <div className="post-actions-row">
        <button
          type="button"
          className={`post-action-btn${copied ? ' is-copied' : ''}`}
          onClick={() => {
            void onShare()
          }}
        >
          {copied ? 'COPIED' : 'SHARE'}
        </button>
        {credits.length > 0 ? (
          <button
            type="button"
            className={`post-action-btn${open ? ' is-open' : ''}`}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
          >
            {creditsButtonLabel(credits)}
          </button>
        ) : null}
      </div>
      {open && credits.length > 0 ? (
        <aside
          id={panelId}
          className="credits-block"
          aria-label="Credits and references"
        >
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
      ) : null}
    </div>
  )
}
