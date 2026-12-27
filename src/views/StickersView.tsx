import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IndexMark } from '../components/IndexMark.tsx'
import { OverflowCue } from '../components/OverflowCue.tsx'
import { Picture } from '../components/Picture.tsx'
import {
  STICKER_PACKS,
  packContainingSticker,
  stickerPackItems,
  type CatalogItem,
  type Section,
  type StickerPackId,
  type WorkItem,
} from '../data/catalog.ts'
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

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return Boolean(
    target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'),
  )
}

export function StickersView({
  section,
  item,
}: StickersViewProps) {
  const [zoomed, setZoomed] = useState<PictureSet | null>(null)
  const [activePack, setActivePack] = useState<StickerPackId>(() =>
    item.kind === 'placeholder' ? 'forthcoming' : 'all',
  )
  const stripRef = useRef<HTMLDivElement>(null)
  const packItems = stickerPackItems(section, activePack)
  const packIndex = Math.max(
    1,
    packItems.findIndex((entry) => entry.id === item.id) + 1,
  )
  const note =
    'note' in item
      ? item.note
      : 'A sticker drop. Peel a pack onto this sheet when it exists.'
  const work = isWork(item) ? item : null
  const workSet = work ? pictureFor(work.image) : undefined

  useEffect(() => {
    setZoomed((current) => {
      if (!current) return null
      return workSet ?? null
    })
  }, [item.id, workSet])

  useEffect(() => {
    setActivePack((current) => packContainingSticker(item, current, section))
  }, [item, section])

  useEffect(() => {
    const active = stripRef.current?.querySelector('.is-active')
    active?.scrollIntoView({
      inline: 'nearest',
      block: 'nearest',
      behavior: 'smooth',
    })
  }, [item.id, activePack])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && zoomed) {
        setZoomed(null)
        return
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTypingTarget(event.target) || isTypingTarget(document.activeElement)) {
        return
      }
      if (packItems.length === 0) return
      const idx = packItems.findIndex((entry) => entry.id === item.id)
      if (idx < 0) return
      const nextIndex =
        event.key === 'ArrowLeft'
          ? (idx - 1 + packItems.length) % packItems.length
          : (idx + 1) % packItems.length
      const target = packItems[nextIndex]
      if (!target) return
      event.preventDefault()
      navigate('stickers', target.id)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [item.id, packItems, zoomed])

  useEffect(() => {
    if (!zoomed) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [zoomed])

  const selectPack = (pack: StickerPackId) => {
    setActivePack(pack)
    const nextItems = stickerPackItems(section, pack)
    if (!nextItems.some((entry) => entry.id === item.id) && nextItems[0]) {
      navigate('stickers', nextItems[0].id)
    }
  }

  return (
    <article className="folio is-stickers">
      <div className="sheet-head">
        <p className="folio-section">{section.indexLabel}</p>
        <IndexMark
          n={packIndex}
          of={packItems.length}
          className="sheet-index"
        />
      </div>
      <h1 className="folio-title">{PAGE_TITLE}</h1>
      <p className="folio-subhead">{PAGE_SUBHEAD}</p>
      <OverflowCue
        className="sticker-packs-overflow"
        scrollerClassName="sticker-packs"
        scrollerAs="nav"
        ariaLabel="Sticker packs"
        activeSelector="button.is-active"
        scrollKey={activePack}
      >
        {STICKER_PACKS.map((pack) => {
          const active = pack.id === activePack
          return (
            <button
              key={pack.id}
              type="button"
              className={active ? 'is-active' : undefined}
              aria-pressed={active}
              onClick={() => selectPack(pack.id)}
            >
              {pack.label}
            </button>
          )
        })}
      </OverflowCue>
      <div
        ref={stripRef}
        className="sticker-strip"
        role="list"
        aria-label={`${activePack} stickers`}
      >
        {packItems.map((drop) => {
          const active = drop.id === item.id
          const shot = isWork(drop) ? pictureFor(drop.image) : undefined
          return (
            <button
              key={drop.id}
              type="button"
              role="listitem"
              className={`sticker-thumb${active ? ' is-active' : ''}${shot ? '' : ' is-label'}`}
              aria-current={active ? 'true' : undefined}
              aria-label={drop.title}
              onClick={() => navigate('stickers', drop.id)}
            >
              {shot ? (
                <img
                  src={shot.thumb}
                  alt=""
                  width={shot.thumbWidth}
                  height={shot.thumbHeight}
                  decoding="async"
                />
              ) : (
                <span className="sticker-thumb-label">{drop.title}</span>
              )}
            </button>
          )
        })}
      </div>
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
