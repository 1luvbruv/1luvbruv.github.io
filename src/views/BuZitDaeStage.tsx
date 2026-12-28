import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CreditsBlock } from '../components/CreditsBlock.tsx'
import { IndexMark } from '../components/IndexMark.tsx'
import { Picture } from '../components/Picture.tsx'
import type { CreditRef } from '../data/catalog.ts'
import { pictureFor, type PictureSet } from '../data/pictures.ts'

type BuZitDaeStageProps = {
  itemIndex: number
  itemCount: number
  credits?: CreditRef[]
}

type Zoomed = {
  set: PictureSet
  alt: string
  title: string
}

const PAGES = [
  {
    id: 'page1',
    image: '/assets/bu-zit-dae-page1-legendes.jpg',
    alt: 'Bu zit dae? — De Legende(s), page with character legend and search targets',
    title: 'De Legende(s)',
  },
  {
    id: 'page2',
    image: '/assets/bu-zit-dae-page2-marktplein.jpg',
    alt: 'Bu zit dae? — Marktplein, 4K Limburg market square search-and-find spread',
    title: 'Marktplein',
  },
]

const STAGE_SIZES = '(max-width: 860px) 92vw, min(72vw, 1600px)'
const ZOOM_SIZES = '100vw'

export function BuZitDaeStage({
  itemIndex,
  itemCount,
  credits,
}: BuZitDaeStageProps) {
  const [zoomed, setZoomed] = useState<Zoomed | null>(null)

  useEffect(() => {
    if (!zoomed) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoomed(null)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [zoomed])

  return (
    <article className="folio is-work">
      <div className="sheet-head">
        <p className="folio-section">314R8ED ideas</p>
        <IndexMark n={itemIndex} of={itemCount} className="sheet-index" />
      </div>
      <h1 className="folio-title">ideas</h1>
      <p className="folio-kicker">05 — POC</p>
      <h2 className="folio-entry">Bu zit dae?</h2>
      <p className="folio-note">
        Kenst dich m vinde? — Wheres Waldo-style Limburg search-and-find book (2 POC pages).
      </p>

      <div className="bu-zit-dae-pages">
        {PAGES.map((page) => {
          const set = pictureFor(page.image)
          if (!set) return null
          return (
            <div key={page.id} className="bu-zit-dae-page">
              <p className="bu-zit-dae-label">{page.title}</p>
              <button
                type="button"
                className="bu-zit-dae-frame"
                onClick={() =>
                  setZoomed({
                    set,
                    alt: page.alt,
                    title: page.title,
                  })
                }
                aria-label={`View ${page.title} full size`}
              >
                <Picture
                  set={set}
                  alt={page.alt}
                  sizes={STAGE_SIZES}
                  priority={page.id === 'page1'}
                />
              </button>
              <p className="folio-original">
                <a href={set.original} target="_blank" rel="noreferrer">
                  Full-size original
                </a>
              </p>
            </div>
          )
        })}
      </div>

      <CreditsBlock credits={credits} />

      {zoomed
        ? createPortal(
            <div
              className="strip-zoom"
              role="dialog"
              aria-modal="true"
              aria-label={`${zoomed.title}, full size`}
              onClick={() => setZoomed(null)}
            >
              <div className="strip-zoom-inner">
                <Picture set={zoomed.set} alt={zoomed.alt} sizes={ZOOM_SIZES} />
                <a
                  className="folio-original"
                  href={zoomed.set.original}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(event) => event.stopPropagation()}
                >
                  Full-size original
                </a>
              </div>
            </div>,
            document.body,
          )
        : null}
    </article>
  )
}
