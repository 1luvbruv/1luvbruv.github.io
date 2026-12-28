import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CreditsBlock } from '../components/CreditsBlock.tsx'
import { IndexMark } from '../components/IndexMark.tsx'
import { Picture } from '../components/Picture.tsx'
import type { GalleryShot, Section, WorkItem } from '../data/catalog.ts'
import { pictureFor, type PictureSet } from '../data/pictures.ts'

type WorkStageProps = {
  section: Section
  item: WorkItem
  itemIndex: number
}

type Zoomed = {
  set: PictureSet
  alt: string
  title: string
}

const STAGE_SIZES = '(max-width: 860px) 92vw, min(72vw, 1600px)'
const ZOOM_SIZES = '100vw'

function worksOf(section: Section): WorkItem[] {
  return section.items.filter((entry): entry is WorkItem => entry.kind === 'work')
}

export function WorkStage({ section, item, itemIndex }: WorkStageProps) {
  const [zoomed, setZoomed] = useState<Zoomed | null>(null)
  const works = worksOf(section)
  const index = works.findIndex((work) => work.id === item.id)
  const staged = works.filter(
    (_, i) => index >= 0 && Math.abs(i - index) <= 1,
  )
  const gallery = item.gallery ?? []
  const currentSet = pictureFor(item.image)

  useEffect(() => {
    setZoomed(null)
    const main = document.querySelector('main.main')
    main?.scrollTo({ top: 0 })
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
    <article className={`folio is-work${item.wide ? ' is-wide' : ''}`}>
      <div className="sheet-head">
        <p className="folio-section">{section.indexLabel}</p>
        <IndexMark
          n={itemIndex}
          of={section.items.length}
          className="sheet-index"
        />
      </div>
      <h1 className="folio-title">{section.label}</h1>
      <p className="folio-kicker">{item.kicker}</p>
      <h2 className="folio-entry">{item.title}</h2>
      {item.series ? <p className="folio-series">{item.series}</p> : null}
      {item.group ? <p className="folio-group">{item.group.intro}</p> : null}
      <div className="strip-stack">
        {staged.map((work) => {
          const set = pictureFor(work.image)
          if (!set) return null
          const active = work.id === item.id
          const wide = work.wide === true
          return (
            <button
              key={work.id}
              type="button"
              className={`strip-frame${wide ? ' is-wide' : ''}${active ? '' : ' is-cached'}`}
              tabIndex={active ? 0 : -1}
              aria-hidden={!active}
              onClick={() =>
                active
                  ? setZoomed({
                      set,
                      alt: work.alt,
                      title: work.title,
                    })
                  : undefined
              }
              aria-label={active ? `View ${work.title} full size` : undefined}
            >
              <Picture
                set={set}
                alt={active ? work.alt : ''}
                sizes={STAGE_SIZES}
                priority={active}
              />
            </button>
          )
        })}
      </div>
      {currentSet ? (
        <p className="folio-original">
          <a href={currentSet.original} target="_blank" rel="noreferrer">
            Full-size original
          </a>
        </p>
      ) : null}
      <p className="folio-note">{item.note}</p>
      {gallery.length > 0 ? (
        <ul className="work-gallery">
          {gallery.map((shot) => (
            <li key={shot.src}>
              <GalleryTile
                shot={shot}
                onOpen={() => {
                  const set = pictureFor(shot.src)
                  if (!set) return
                  setZoomed({
                    set,
                    alt: shot.alt,
                    title: shot.caption,
                  })
                }}
              />
            </li>
          ))}
        </ul>
      ) : null}
      <CreditsBlock credits={item.credits} />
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

function GalleryTile({
  shot,
  onOpen,
}: {
  shot: GalleryShot
  onOpen: () => void
}) {
  const set = pictureFor(shot.src)
  return (
    <button
      type="button"
      className="work-gallery-shot"
      onClick={onOpen}
      aria-label={`View ${shot.caption} full size`}
    >
      {set ? (
        <img
          src={set.thumb}
          alt={shot.alt}
          width={set.thumbWidth}
          height={set.thumbHeight}
          decoding="async"
        />
      ) : (
        <img
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          decoding="async"
        />
      )}
      <span>{shot.caption}</span>
    </button>
  )
}
