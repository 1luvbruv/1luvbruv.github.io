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
  libraryFileUrl,
  playlistTracks,
  trackArtworkUrl,
  visiblePlaylists,
  type Library,
  type LibraryPlaylist,
  type LibraryTrack,
} from '../data/library.ts'
import type { SCSound } from '../lib/soundcloudWidget.ts'
import type { SoundCloudPlayerApi } from './useSoundCloudPlayer.tsx'
import { useMusicLibrary } from './useMusicLibrary.tsx'

type Html5PlayerApi = SoundCloudPlayerApi & {
  playTrack: (playlistId: string, trackId: string) => void
}

const Html5PlayerContext = createContext<Html5PlayerApi | null>(null)

function soundFromTrack(library: Library, track: LibraryTrack): SCSound {
  return {
    title: track.artist ? `${track.title} — ${track.artist}` : track.title,
    duration: track.durationSec ? track.durationSec * 1000 : undefined,
    artwork_url: trackArtworkUrl(library, track),
  }
}

export function Html5PlayerProvider({ children }: { children: ReactNode }) {
  const { library, publicReady } = useMusicLibrary()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const pendingPlay = useRef(false)
  const [playlistId, setPlaylistId] = useState<string | null>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [ready, setReady] = useState(false)

  const playlist: LibraryPlaylist | null = useMemo(() => {
    const visible = visiblePlaylists(library)
    return visible.find((entry) => entry.id === playlistId) ?? visible[0] ?? null
  }, [library, playlistId])

  const tracks = useMemo(
    () => (playlist ? playlistTracks(library, playlist) : []),
    [library, playlist],
  )
  const currentTrack = tracks[index] ?? tracks[0] ?? null
  const sounds = useMemo(
    () => tracks.map((track) => soundFromTrack(library, track)),
    [library, tracks],
  )

  const loadTrack = useCallback(
    (track: LibraryTrack | null, autoplay: boolean) => {
      const audio = audioRef.current
      if (!audio || !track) return
      const src = libraryFileUrl(track.file, `${track.version}-${track.updatedAt}`)
      if (audio.src !== new URL(src, window.location.href).href) {
        audio.src = src
      }
      setElapsed(0)
      setDuration(track.durationSec ?? 0)
      setReady(true)
      if (autoplay) {
        void audio.play().then(
          () => setPlaying(true),
          () => setPlaying(false),
        )
      }
    },
    [],
  )

  useEffect(() => {
    if (!publicReady) return
    const visible = visiblePlaylists(library)
    if (!playlistId && visible[0]) setPlaylistId(visible[0].id)
  }, [library, playlistId, publicReady])

  useEffect(() => {
    if (!publicReady || !currentTrack) return
    loadTrack(currentTrack, pendingPlay.current)
    pendingPlay.current = false
  }, [currentTrack, loadTrack, publicReady])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onTime = () => setElapsed(audio.currentTime || 0)
    const onMeta = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration)
      }
    }
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onEnded = () => {
      setPlaying(false)
      setIndex((current) => {
        if (tracks.length === 0) return 0
        return (current + 1) % tracks.length
      })
      pendingPlay.current = true
    }
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onMeta)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)
    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onMeta)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
    }
  }, [tracks.length])

  const play = useCallback(() => {
    const audio = audioRef.current
    if (!audio) {
      pendingPlay.current = true
      return
    }
    void audio.play().then(
      () => setPlaying(true),
      () => {
        pendingPlay.current = true
      },
    )
  }, [])

  const pause = useCallback(() => {
    pendingPlay.current = false
    audioRef.current?.pause()
    setPlaying(false)
  }, [])

  const toggle = useCallback(() => {
    if (playing) pause()
    else play()
  }, [pause, play, playing])

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = Math.max(0, seconds)
    setElapsed(audio.currentTime)
  }, [])

  const skip = useCallback(
    (nextIndex: number) => {
      if (tracks.length === 0) return
      const wrapped = ((nextIndex % tracks.length) + tracks.length) % tracks.length
      pendingPlay.current = playing
      setIndex(wrapped)
    },
    [playing, tracks.length],
  )

  const next = useCallback(() => skip(index + 1), [index, skip])
  const prev = useCallback(() => skip(index - 1), [index, skip])

  const playTrack = useCallback(
    (nextPlaylistId: string, trackId: string) => {
      const nextPlaylist = visiblePlaylists(library).find(
        (entry) => entry.id === nextPlaylistId,
      )
      if (!nextPlaylist) return
      const nextTracks = playlistTracks(library, nextPlaylist)
      const nextIndex = nextTracks.findIndex((track) => track.id === trackId)
      const track = nextTracks[nextIndex]
      if (nextIndex < 0 || !track) return
      pendingPlay.current = true
      setPlaylistId(nextPlaylistId)
      setIndex(nextIndex)
      const audio = audioRef.current
      if (!audio) return
      const src = libraryFileUrl(track.file, `${track.version}-${track.updatedAt}`)
      if (audio.src !== new URL(src, window.location.href).href) {
        audio.src = src
      }
      void audio.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      )
    },
    [library],
  )

  const loadUrl = useCallback((_url: string) => {}, [])
  const setMusicSlot = useCallback((_el: HTMLElement | null) => {}, [])

  const current = currentTrack ? soundFromTrack(library, currentTrack) : null
  const nextSound =
    tracks.length > 0
      ? soundFromTrack(library, tracks[(index + 1) % tracks.length])
      : null

  const api = useMemo<Html5PlayerApi>(
    () => ({
      ready,
      playing,
      elapsed,
      duration: duration || currentTrack?.durationSec || 0,
      index: tracks.length === 0 ? 0 : Math.min(index, tracks.length - 1),
      sounds,
      current,
      nextSound,
      setName: playlist?.title ?? '',
      activeUrl: currentTrack ? libraryFileUrl(currentTrack.file) : '',
      play,
      pause,
      toggle,
      next,
      prev,
      seek,
      skip,
      loadUrl,
      setMusicSlot,
      playTrack,
    }),
    [
      current,
      currentTrack,
      duration,
      elapsed,
      index,
      loadUrl,
      next,
      nextSound,
      pause,
      play,
      playTrack,
      playing,
      playlist?.title,
      prev,
      ready,
      seek,
      setMusicSlot,
      skip,
      sounds,
      toggle,
      tracks.length,
    ],
  )

  return (
    <Html5PlayerContext.Provider value={api}>
      {children}
      <audio ref={audioRef} preload="metadata" className="html5-audio" />
    </Html5PlayerContext.Provider>
  )
}

export function useHtml5Player(): Html5PlayerApi {
  const value = useContext(Html5PlayerContext)
  if (!value) {
    throw new Error('useHtml5Player must be used within Html5PlayerProvider')
  }
  return value
}
