import { SOUNDCLOUD_WIDGET_API } from '../data/soundcloud.ts'

export type SCSound = {
  title?: string
  duration?: number
  artwork_url?: string | null
  permalink_url?: string
  user?: { username?: string }
}

export type SCProgress = {
  currentPosition?: number
  relativePosition?: number
}

export type SCWidget = {
  bind: (event: string, listener: (data?: SCProgress) => void) => void
  play: () => void
  pause: () => void
  next: () => void
  prev: () => void
  seekTo: (ms: number) => void
  skip: (index: number) => void
  getDuration: (cb: (ms: number) => void) => void
  getPosition: (cb: (ms: number) => void) => void
  getCurrentSound: (cb: (sound: SCSound | null) => void) => void
  getSounds: (cb: (sounds: SCSound[]) => void) => void
  isPaused: (cb: (paused: boolean) => void) => void
  getCurrentSoundIndex: (cb: (index: number) => void) => void
}

type SCApi = {
  Widget: ((el: HTMLIFrameElement | string) => SCWidget) & {
    Events: {
      READY: string
      PLAY: string
      PAUSE: string
      FINISH: string
      PLAY_PROGRESS: string
      SEEK: string
    }
  }
}

declare global {
  interface Window {
    SC?: SCApi
  }
}

let loading: Promise<SCApi> | null = null

export function loadSoundCloudApi(): Promise<SCApi> {
  if (window.SC?.Widget) return Promise.resolve(window.SC)
  if (loading) return loading
  loading = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SOUNDCLOUD_WIDGET_API}"]`,
    )
    const onReady = () => {
      if (window.SC?.Widget) resolve(window.SC)
      else reject(new Error('SoundCloud Widget API missing'))
    }
    if (existing) {
      existing.addEventListener('load', onReady)
      existing.addEventListener('error', () =>
        reject(new Error('SoundCloud Widget API failed')),
      )
      if (window.SC?.Widget) onReady()
      return
    }
    const script = document.createElement('script')
    script.src = SOUNDCLOUD_WIDGET_API
    script.async = true
    script.onload = onReady
    script.onerror = () => reject(new Error('SoundCloud Widget API failed'))
    document.head.appendChild(script)
  })
  return loading
}

export function artworkSrc(url: string | null | undefined, size = 't50x50'): string | null {
  if (!url) return null
  return url.replace('-large.', `-${size}.`).replace('-t500x500.', `-${size}.`)
}
