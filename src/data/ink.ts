/** Locked tokens from STYLE_GUIDE.md (dessn.webp + ink-og.png). */
export const INK = {
  paper: '#e8e4da',
  paper2: '#ddd6c8',
  char: '#141412',
  muted: '#8c8b85',
  cobalt: '#1e3f9a',
  crimson: '#c41c32',
  gold: '#d4a017',
} as const

export const ART_SECTIONS = [
  'portraits',
  'memes',
  'cartoons',
] as const

export type ArtSectionId = (typeof ART_SECTIONS)[number]

export function isArtSection(id: string): id is ArtSectionId {
  return (ART_SECTIONS as readonly string[]).includes(id)
}
