import { useEffect, useMemo } from 'react'
import {
  SECTIONS,
  type CatalogItem,
  type Section,
  type WorkItem,
} from '../data/catalog.ts'
import {
  largestSrc,
  pictureFor,
  smallestSrc,
  type PictureSet,
} from '../data/pictures.ts'

const memoryCache = new Map<string, HTMLImageElement>()

function warmUrl(url: string) {
  if (!url || memoryCache.has(url)) return
  const img = new Image()
  img.decoding = 'async'
  img.src = url
  memoryCache.set(url, img)
}

function warmDisplay(set: PictureSet | undefined) {
  if (!set) return
  warmUrl(largestSrc(set.avif) || set.fallback)
}

function warmThumb(set: PictureSet | undefined) {
  if (!set) return
  warmUrl(set.thumb)
}

function isWork(item: CatalogItem): item is WorkItem {
  return item.kind === 'work'
}

function setsForWork(work: WorkItem, includeGallery: boolean): PictureSet[] {
  const main = pictureFor(work.image)
  const gallery = includeGallery
    ? (work.gallery ?? [])
        .map((shot) => pictureFor(shot.src))
        .filter((set): set is PictureSet => Boolean(set))
    : []
  return main ? [main, ...gallery] : gallery
}

type ImageWarmProps = {
  section: Section
  item: CatalogItem
}

export function ImageWarm({ section, item }: ImageWarmProps) {
  const cartoons = useMemo(() => {
    const cartoonSection = SECTIONS.find((entry) => entry.id === 'cartoons')
    return (cartoonSection?.items ?? []).filter(isWork)
  }, [])

  const hot = useMemo(() => {
    const works = section.items.filter(isWork)
    const index = works.findIndex((work) => work.id === item.id)
    const current = item.kind === 'work' ? item : undefined
    const prev = index > 0 ? works[index - 1] : undefined
    const next = index >= 0 ? works[index + 1] : undefined
    return { current, prev, next }
  }, [section, item])

  useEffect(() => {
    const { current, prev, next } = hot
    if (current) {
      for (const set of setsForWork(current, true)) {
        warmDisplay(set)
        warmThumb(set)
      }
    }
    for (const neighbor of [prev, next]) {
      if (!neighbor) continue
      for (const set of setsForWork(neighbor, true)) {
        warmDisplay(set)
        warmThumb(set)
      }
    }
  }, [hot])

  useEffect(() => {
    if (section.id !== 'cartoons') return
    const id = window.setTimeout(() => {
      for (const work of cartoons) {
        const set = pictureFor(work.image)
        if (!set) continue
        warmUrl(smallestSrc(set.avif) || smallestSrc(set.webp))
      }
    }, 400)
    return () => window.clearTimeout(id)
  }, [section.id, cartoons])

  useEffect(() => {
    const links: HTMLLinkElement[] = []
    const { current, prev, next } = hot
    const attach = (set: PictureSet, rel: 'preload' | 'prefetch') => {
      const href = largestSrc(set.avif) || set.fallback
      if (!href) return
      const link = document.createElement('link')
      link.rel = rel
      link.as = 'image'
      link.href = href
      if (href.endsWith('.avif')) link.type = 'image/avif'
      document.head.appendChild(link)
      links.push(link)
    }
    if (current) {
      for (const set of setsForWork(current, true)) attach(set, 'preload')
    }
    for (const neighbor of [prev, next]) {
      if (!neighbor) continue
      for (const set of setsForWork(neighbor, true)) attach(set, 'prefetch')
    }
    return () => {
      for (const link of links) link.remove()
    }
  }, [hot])

  return null
}
