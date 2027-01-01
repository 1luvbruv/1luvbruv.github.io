import {
  DEFAULT_ITEM_ID,
  DEFAULT_SECTION_ID,
  ITEM_ALIASES,
  SECTION_ALIASES,
  SECTION_IDS,
  getItem,
  getSection,
  type SectionId,
} from '../data/catalog.ts'

export type Route = {
  sectionId: SectionId
  itemId: string
  page?: 'manage'
  trackId?: string
}

function isSectionId(value: string | undefined): value is SectionId {
  return SECTION_IDS.includes(value as SectionId)
}

function resolveSectionId(value: string | undefined): SectionId {
  if (isSectionId(value)) return value
  if (value && value in SECTION_ALIASES) return SECTION_ALIASES[value]
  return DEFAULT_SECTION_ID
}

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, '').replace(/^\//, '')
  const parts = raw.split('/').filter(Boolean)
  if (parts[0] === 'manage') {
    return {
      page: 'manage',
      sectionId: DEFAULT_SECTION_ID,
      itemId: DEFAULT_ITEM_ID,
    }
  }
  if (parts.length === 1 && parts[0] in ITEM_ALIASES) {
    const alias = ITEM_ALIASES[parts[0]]
    const section = getSection(alias.section)
    const item = getItem(section, alias.item)
    return { sectionId: section.id, itemId: item.id }
  }
  const [sectionPart, itemPart, trackPart] = parts
  const sectionId = resolveSectionId(sectionPart)
  const section = getSection(sectionId)
  const fallbackItem =
    sectionId === DEFAULT_SECTION_ID ? DEFAULT_ITEM_ID : section.items[0].id
  if (sectionId === 'music' && itemPart) {
    return {
      sectionId,
      itemId: itemPart,
      trackId: trackPart,
    }
  }
  const item = getItem(section, itemPart || fallbackItem)
  return { sectionId: section.id, itemId: item.id }
}

export function toHash(sectionId: SectionId, itemId?: string): string {
  const section = getSection(sectionId)
  if (section.id === 'music' && itemId) {
    return `#/${section.id}/${itemId}`
  }
  const item = getItem(section, itemId)
  return `#/${section.id}/${item.id}`
}

export function readRoute(): Route {
  if (typeof window === 'undefined') {
    return { sectionId: DEFAULT_SECTION_ID, itemId: DEFAULT_ITEM_ID }
  }
  return parseHash(window.location.hash)
}

export function navigate(sectionId: SectionId, itemId?: string): void {
  const next = toHash(sectionId, itemId)
  if (window.location.hash === next) return
  window.location.hash = next
}

export function ensureDefaultHash(): void {
  if (!window.location.hash || window.location.hash === '#') {
    window.location.replace(
      `${window.location.pathname}${window.location.search}${toHash(
        DEFAULT_SECTION_ID,
        DEFAULT_ITEM_ID,
      )}`,
    )
    return
  }
  const raw = window.location.hash.replace(/^#/, '').replace(/^\//, '')
  const parts = raw.split('/').filter(Boolean)
  if (parts[0] === 'manage') return
  const short = parts[0]
  if (short && short in ITEM_ALIASES && !raw.includes('/')) {
    return
  }
  if (parts[0] === 'music' && parts[1]) return
  const route = parseHash(window.location.hash)
  const canonical = toHash(route.sectionId, route.itemId)
  if (window.location.hash !== canonical) {
    window.location.replace(
      `${window.location.pathname}${window.location.search}${canonical}`,
    )
  }
}
