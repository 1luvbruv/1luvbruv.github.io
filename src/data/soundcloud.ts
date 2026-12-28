export type SoundCloudEntry = {
  id: string
  title: string
  kicker: string
  note: string
  url: string
  credits?: {
    label: string
    role?: string
    url?: string
    note?: string
  }[]
}

/**
 * SoundCloud playlists and tracks.
 * Add a new entry here to create a new Music post automatically.
 * Supports both /sets/ playlists and single tracks.
 */
export const SOUNDCLOUD_ENTRIES: SoundCloudEntry[] = [
  {
    id: '3bs-weekend-nuggets',
    title: "3B's Weekend Nuggets",
    kicker: 'Playlist',
    note: 'Weekend nuggets jam — mixes and field recordings from the 3BS sessions.',
    url: 'https://soundcloud.com/stingin_roger/sets/3bs-weekend-nuggets-jam',
  },
  {
    id: 'next-thing-touching',
    title: "Next Thing We're Touching",
    kicker: 'Playlist',
    note: "The next thing we're touching — a mix of shanties and sounds.",
    url: 'https://soundcloud.com/stingin_roger/sets/next-thing-were-touching',
  },
]

export const DEFAULT_ENTRY_ID = SOUNDCLOUD_ENTRIES[0].id

export function widgetSrcFor(url: string): string {
  return (
    'https://w.soundcloud.com/player/?url=' +
    encodeURIComponent(url) +
    '&color=%231e245e&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false'
  )
}

export const SOUNDCLOUD_WIDGET_API = 'https://w.soundcloud.com/player/api.js'
