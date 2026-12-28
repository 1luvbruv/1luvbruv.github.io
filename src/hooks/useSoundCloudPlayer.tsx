import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  SOUNDCLOUD_ENTRIES,
  DEFAULT_ENTRY_ID,
  widgetSrcFor,
} from '../data/soundcloud.ts'
import {
  loadSoundCloudApi,
  type SCSound,
  type SCWidget,
} from '../lib/soundcloudWidget.ts'

export type SoundCloudPlayerApi = {
  ready: boolean
  playing: boolean
  elapsed: number
  duration: number
  index: number
  sounds: SCSound[]
  current: SCSound | null
  nextSound: SCSound | null
  setName: string
  activeUrl: string
  play: () => void
  pause: () => void
  toggle: () => void
  next: () => void
  prev: () => void
  seek: (seconds: number) => void
  skip: (index: number) => void
  loadUrl: (url: string) => void
  setMusicSlot: (el: HTMLElement | null) => void
}

const SoundCloudPlayerContext = createContext<SoundCloudPlayerApi | null>(null)

const defaultEntry = SOUNDCLOUD_ENTRIES.find((e) => e.id === DEFAULT_ENTRY_ID) ?? SOUNDCLOUD_ENTRIES[0]

export function SoundCloudPlayerProvider({ children }: { children: ReactNode }) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const widgetRef = useRef<SCWidget | null>(null)
  const pendingPlay = useRef(false)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [index, setIndex] = useState(0)
  const [sounds, setSounds] = useState<SCSound[]>([])
  const [current, setCurrent] = useState<SCSound | null>(null)
  const [slot, setMusicSlot] = useState<HTMLElement | null>(null)
  const [activeUrl, setActiveUrl] = useState(defaultEntry.url)
  const [setName, setSetName] = useState(defaultEntry.title)

  const refresh = useCallback((widget: SCWidget) => {
    widget.getSounds((list) => setSounds(Array.isArray(list) ? list : []))
    widget.getCurrentSound((sound) => setCurrent(sound ?? null))
    widget.getCurrentSoundIndex((i) => setIndex(typeof i === 'number' && i >= 0 ? i : 0))
    widget.getDuration((ms) => setDuration(ms > 0 ? ms / 1000 : 0))
    widget.getPosition((ms) => setElapsed(ms > 0 ? ms / 1000 : 0))
    widget.isPaused((paused) => setPlaying(!paused))
  }, [])

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return
    let widget: SCWidget | null = null
    let cancelled = false
    void loadSoundCloudApi().then((SC) => {
      if (cancelled || !iframeRef.current) return
      widget = SC.Widget(iframe)
      widgetRef.current = widget
      const events = SC.Widget.Events
      widget.bind(events.READY, () => {
        if (cancelled || !widget) return
        setReady(true)
        refresh(widget)
        if (pendingPlay.current) {
          pendingPlay.current = false
          widget.play()
        }
      })
      widget.bind(events.PLAY, () => {
        setPlaying(true)
        if (widget) refresh(widget)
      })
      widget.bind(events.PAUSE, () => setPlaying(false))
      widget.bind(events.FINISH, () => setPlaying(false))
      widget.bind(events.PLAY_PROGRESS, (data) => {
        const ms = data?.currentPosition ?? 0
        setElapsed(ms / 1000)
      })
    })
    return () => {
      cancelled = true
      widgetRef.current = null
    }
  }, [refresh])

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return

    const place = () => {
      if (!slot) {
        iframe.classList.add('is-parked')
        iframe.removeAttribute('style')
        iframe.setAttribute('aria-hidden', 'true')
        return
      }
      const rect = slot.getBoundingClientRect()
      const main = document.querySelector('.main-scroll')
      const mainRect = main?.getBoundingClientRect()
      iframe.classList.remove('is-parked')
      iframe.removeAttribute('aria-hidden')
      iframe.style.top = `${rect.top}px`
      iframe.style.left = `${rect.left}px`
      iframe.style.width = `${Math.max(0, rect.width)}px`
      iframe.style.height = `${Math.max(0, rect.height)}px`
      if (mainRect) {
        const clipTop = Math.max(0, mainRect.top - rect.top)
        const clipRight = Math.max(0, rect.right - mainRect.right)
        const clipBottom = Math.max(0, rect.bottom - mainRect.bottom)
        const clipLeft = Math.max(0, mainRect.left - rect.left)
        iframe.style.clipPath = `inset(${clipTop}px ${clipRight}px ${clipBottom}px ${clipLeft}px)`
      } else {
        iframe.style.clipPath = 'none'
      }
    }

    place()
    const observer = slot ? new ResizeObserver(place) : null
    if (slot) observer?.observe(slot)
    window.addEventListener('resize', place)
    const main = document.querySelector('.main-scroll')
    main?.addEventListener('scroll', place, { passive: true })
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', place)
      main?.removeEventListener('scroll', place)
    }
  }, [slot])

  const play = useCallback(() => {
    const widget = widgetRef.current
    if (!widget) {
      pendingPlay.current = true
      return
    }
    widget.play()
    if (!ready) {
      pendingPlay.current = true
    }
  }, [ready])

  const pause = useCallback(() => {
    pendingPlay.current = false
    widgetRef.current?.pause()
  }, [])

  const toggle = useCallback(() => {
    if (playing) pause()
    else play()
  }, [pause, play, playing])

  const next = useCallback(() => {
    widgetRef.current?.next()
  }, [])

  const prev = useCallback(() => {
    widgetRef.current?.prev()
  }, [])

  const skip = useCallback((i: number) => {
    widgetRef.current?.skip(i)
  }, [])

  const seek = useCallback((seconds: number) => {
    widgetRef.current?.seekTo(Math.max(0, seconds) * 1000)
  }, [])

  const loadUrl = useCallback((url: string) => {
    if (url === activeUrl) return
    const widget = widgetRef.current
    if (widget && 'load' in widget) {
      setReady(false)
      setActiveUrl(url)
      const entry = SOUNDCLOUD_ENTRIES.find((e) => e.url === url)
      if (entry) setSetName(entry.title)
      ;(widget as SCWidget & { load: (url: string, opts?: object) => void }).load(
        url,
        { auto_play: false }
      )
    }
  }, [activeUrl])

  const nextSound = useMemo(() => {
    if (sounds.length === 0) return null
    return sounds[(index + 1) % sounds.length] ?? null
  }, [index, sounds])

  const api = useMemo<SoundCloudPlayerApi>(
    () => ({
      ready,
      playing,
      elapsed,
      duration: current?.duration ? current.duration / 1000 : duration,
      index,
      sounds,
      current,
      nextSound,
      setName,
      activeUrl,
      play,
      pause,
      toggle,
      next,
      prev,
      seek,
      skip,
      loadUrl,
      setMusicSlot,
    }),
    [
      activeUrl,
      current,
      duration,
      elapsed,
      index,
      loadUrl,
      next,
      nextSound,
      pause,
      play,
      playing,
      prev,
      ready,
      seek,
      setName,
      skip,
      sounds,
      toggle,
    ],
  )

  return (
    <SoundCloudPlayerContext.Provider value={api}>
      {children}
      <iframe
        ref={iframeRef}
        className="sc-widget-frame is-parked"
        title={`${defaultEntry.title} — Stingin' Roger`}
        src={widgetSrcFor(defaultEntry.url)}
        allow="autoplay; encrypted-media"
      />
    </SoundCloudPlayerContext.Provider>
  )
}

export function useSoundCloudPlayer(): SoundCloudPlayerApi {
  const value = useContext(SoundCloudPlayerContext)
  if (!value) {
    throw new Error('useSoundCloudPlayer must be used within SoundCloudPlayerProvider')
  }
  return value
}
