import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { IndexMark } from '../components/IndexMark.tsx'
import { Picture } from '../components/Picture.tsx'
import type { CatalogItem, Section, WorkItem } from '../data/catalog.ts'
import { pictureFor, type PictureSet } from '../data/pictures.ts'
import { navigate } from '../lib/route.ts'

const PAGE_TITLE = 'do you even sticker?'
const PAGE_SUBHEAD = ''
const STAGE_SIZES = '(max-width: 860px) 92vw, min(72vw, 1600px)'
const ZOOM_SIZES = '100vw'

type StickersViewProps = {
  section: Section
  item: CatalogItem
  itemIndex: number
}

function isWork(item: CatalogItem): item is WorkItem {
  return item.kind === 'work'
}

export function StickersView({
  section,
  item,
  itemIndex,
}: StickersViewProps) {
  const [zoomed, setZoomed] = useState<PictureSet | null>(null)
  const note =
    'note' in item
      ? item.note
      : 'A sticker drop. Peel a pack onto this sheet when it exists.'
  const work = isWork(item) ? item : null
  const workSet = work ? pictureFor(work.image) : undefined

  useEffect(() => {
    setZoomed(null)
  }, [item.id])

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
    <article className="folio is-stickers">
      <div className="sheet-head">
        <p className="folio-section">{section.indexLabel}</p>
        <IndexMark
          n={itemIndex}
          of={section.items.length}
          className="sheet-index"
        />
      </div>
      <h1 className="folio-title">{PAGE_TITLE}</h1>
      <p className="folio-subhead">{PAGE_SUBHEAD}</p>
      <p className="folio-kicker">{item.kicker}</p>
      <h2 className="folio-entry">{item.title}</h2>
      <p className="folio-deck">{section.deck}</p>
      {work && workSet ? (
        <>
          <div className="strip-stack">
            <button
              type="button"
              className="strip-frame"
              onClick={() => setZoomed(workSet)}
              aria-label={`View ${work.title} full size`}
            >
              <Picture
                set={workSet}
                alt={work.alt}
                sizes={STAGE_SIZES}
                priority
              />
            </button>
          </div>
          <p className="folio-original">
            <a href={workSet.original} target="_blank" rel="noreferrer">
              Full-size original
            </a>
          </p>
        </>
      ) : null}
      <ul className="sticker-drops">
        {section.items.map((drop, index) => {
          const active = drop.id === item.id
          const shot = isWork(drop) ? pictureFor(drop.image) : undefined
          return (
            <li key={drop.id}>
              <a
                className={`sticker-drop${active ? ' is-active' : ''}`}
                href={`#/stickers/${drop.id}`}
                onClick={(event) => {
                  event.preventDefault()
                  navigate('stickers', drop.id)
                }}
              >
                {shot ? (
                  <span className="sticker-drop-sheet is-art">
                    <img
                      src={shot.thumb}
                      alt=""
                      width={shot.thumbWidth}
                      height={shot.thumbHeight}
                      decoding="async"
                    />
                  </span>
                ) : (
                  <span className="sticker-drop-sheet" aria-hidden="true" />
                )}
                <span className="sticker-drop-meta">
                  <IndexMark n={index + 1} of={section.items.length} />
                  <span className="sticker-drop-title">{drop.title}</span>
                </span>
              </a>
            </li>
          )
        })}
      </ul>
      <p className="folio-note">{note}</p>
      <p className="folio-meta">
        Reserved in <code>src/data/catalog.ts</code> — steal, rework, remix.
      </p>
      <aside className="ride-strip" aria-label="Iggy rides, Laa-Laa follows">
        <figure className="ride-iggy">
          <img
            src="/assets/iggy-indigo-logo.png"
            alt="Iggy Pop"
            width={1024}
            height={1024}
          />
          <figcaption className="ride-line">
            <span>&amp; I RIDE</span>
            <span>&amp; I RIDE</span>
            <span>&amp; I RIDE</span>
          </figcaption>
        </figure>
        <ul className="ride-laas">
          {Array.from({ length: 4 }, (_, index) => (
            <li key={index}>
              <img
                src="/assets/laa-laa.png"
                alt={index === 0 ? 'Laa-Laa' : ''}
                width={388}
                height={442}
              />
            </li>
          ))}
        </ul>
      </aside>
      {zoomed && work
        ? createPortal(
            <div
              className="strip-zoom"
              role="dialog"
              aria-modal="true"
              aria-label={`${work.title}, full size`}
              onClick={() => setZoomed(null)}
            >
              <div className="strip-zoom-inner">
                <Picture set={zoomed} alt={work.alt} sizes={ZOOM_SIZES} />
                <a
                  className="folio-original"
                  href={zoomed.original}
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
