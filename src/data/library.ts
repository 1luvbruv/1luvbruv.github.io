export const LIBRARY_BASE_DEFAULT = 'https://1luvbruv.github.io/rrrtfolio-music'
export const MUSIC_REPO = '1luvbruv/rrrtfolio-music'
export const MUSIC_SOFT_LIMIT_KB = 1024 * 1024
export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024

export const AUDIO_EXTENSIONS = ['mp3', 'wav', 'flac', 'm4a', 'aac', 'ogg', 'aif', 'aiff'] as const
export const ARTWORK_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'] as const

export type PlaylistLayout = 'list' | 'grid' | 'compact'

export type LibraryTrack = {
  id: string
  title: string
  artist?: string
  file: string
  version: number
  versionLabel?: string
  artwork?: string
  downloadable: boolean
  durationSec?: number
  addedAt: string
  updatedAt: string
}

export type LibraryPlaylist = {
  id: string
  title: string
  description?: string
  cover?: string
  trackIds: string[]
  layout: PlaylistLayout
  visible: boolean
}

export type Library = {
  version: 1
  defaultArtwork: string | null
  tracks: LibraryTrack[]
  playlists: LibraryPlaylist[]
  display: { playlistOrder: string[] }
}

export const EMPTY_LIBRARY: Library = {
  version: 1,
  defaultArtwork: null,
  tracks: [],
  playlists: [],
  display: { playlistOrder: [] },
}

export const ARTWORK_PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#cfcbc2"/><circle cx="32" cy="32" r="11" fill="none" stroke="#2b2a27" stroke-width="2"/><circle cx="32" cy="32" r="3" fill="#2b2a27"/></svg>`,
  )

export function libraryBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname
    if (host === '127.0.0.1' || host === 'localhost') {
      const override = new URLSearchParams(window.location.search).get('libraryBase')
      if (override) return override.replace(/\/$/, '')
    }
  }
  return LIBRARY_BASE_DEFAULT
}

export function libraryFileUrl(path: string, cacheBust?: string | number): string {
  const base = `${libraryBaseUrl()}/${path.replace(/^\//, '')}`
  if (cacheBust == null) return base
  return `${base}?v=${encodeURIComponent(String(cacheBust))}`
}

export function isLibrary(value: unknown): value is Library {
  if (!value || typeof value !== 'object') return false
  const data = value as Library
  return (
    data.version === 1 &&
    Array.isArray(data.tracks) &&
    Array.isArray(data.playlists) &&
    Boolean(data.display) &&
    Array.isArray(data.display.playlistOrder)
  )
}

export function orderedPlaylists(library: Library): LibraryPlaylist[] {
  const byId = new Map(library.playlists.map((playlist) => [playlist.id, playlist]))
  const seen = new Set<string>()
  const ordered: LibraryPlaylist[] = []
  for (const id of library.display.playlistOrder) {
    const playlist = byId.get(id)
    if (playlist && !seen.has(id)) {
      ordered.push(playlist)
      seen.add(id)
    }
  }
  for (const playlist of library.playlists) {
    if (!seen.has(playlist.id)) ordered.push(playlist)
  }
  return ordered
}

export function visiblePlaylists(library: Library): LibraryPlaylist[] {
  return orderedPlaylists(library).filter((playlist) => playlist.visible)
}

export function playlistTracks(
  library: Library,
  playlist: LibraryPlaylist,
): LibraryTrack[] {
  const byId = new Map(library.tracks.map((track) => [track.id, track]))
  return playlist.trackIds
    .map((id) => byId.get(id))
    .filter((track): track is LibraryTrack => Boolean(track))
}

export function libraryIsPublic(library: Library | null): boolean {
  if (!library) return false
  return visiblePlaylists(library).some(
    (playlist) => playlistTracks(library, playlist).length > 0,
  )
}

export function trackArtworkPath(
  library: Library,
  track: LibraryTrack | null | undefined,
): string | null {
  if (track?.artwork) return track.artwork
  if (library.defaultArtwork) return library.defaultArtwork
  return null
}

export function trackArtworkUrl(
  library: Library,
  track: LibraryTrack | null | undefined,
): string {
  const path = trackArtworkPath(library, track)
  if (!path) return ARTWORK_PLACEHOLDER
  return libraryFileUrl(path, track?.updatedAt ?? library.defaultArtwork ?? '')
}

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
  return slug || `item-${Date.now().toString(36)}`
}

export function uniqueId(base: string, taken: Iterable<string>): string {
  const used = new Set(taken)
  if (!used.has(base)) return base
  let n = 2
  while (used.has(`${base}-${n}`)) n += 1
  return `${base}-${n}`
}

export function fileExtension(name: string): string {
  const parts = name.toLowerCase().split('.')
  return parts.length > 1 ? parts[parts.length - 1] : ''
}

export function nowIso(): string {
  return new Date().toISOString()
}
