import type { PointerEvent } from 'react'
import { pad2 } from './IndexMark.tsx'
import { PaperGrain } from './PaperGrain.tsx'
import { ARTWORK_PLACEHOLDER } from '../data/library.ts'
import { useMusicLibrary } from '../hooks/useMusicLibrary.tsx'
import { usePlayer } from '../hooks/usePlayer.ts'
import { artworkSrc } from '../lib/soundcloudWidget.ts'

function formatTime(seconds: number): string {
  const t = Math.max(0, Math.floor(seconds))
  return `${Math.floor(t / 60)}:${pad2(t % 60)}`
}

export function Player() {
  const player = usePlayer()
  const { publicReady } = useMusicLibrary()
  const duration = player.duration
  const progress =
    duration > 0 ? Math.min(1, player.elapsed / duration) : 0
  const art = publicReady
    ? player.current?.artwork_url || ARTWORK_PLACEHOLDER
    : artworkSrc(player.current?.artwork_url)
  const title = player.current?.title ?? player.setName
  const nextTitle = player.nextSound?.title
  const total = player.sounds.length

  const onSeek = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = rect.width <= 0 ? 0 : (event.clientX - rect.left) / rect.width
    player.seek(ratio * duration)
  }

  return (
    <aside className="player" aria-label="Music player">
      <PaperGrain />
      <div
        className="player-rail"
        role="slider"
        aria-valuemin={0}
        aria-valuemax={duration}
        aria-valuenow={Math.floor(player.elapsed)}
        aria-label="Seek"
        tabIndex={0}
        onPointerDown={onSeek}
      >
        <span className="player-rail-fill" style={{ width: `${progress * 100}%` }} />
      </div>
      <div className={`player-row${art ? ' has-art' : ''}`}>
        {art ? (
          <img
            className="player-art"
            src={art}
            alt=""
            width={32}
            height={32}
            decoding="async"
          />
        ) : null}
        <div className="player-controls">
          <button type="button" className="player-btn" onClick={player.prev} aria-label="Previous track">
            <PrevIcon />
          </button>
          <button
            type="button"
            className="player-btn player-play"
            onClick={player.toggle}
            aria-label={player.playing ? 'Pause' : 'Play'}
          >
            {player.playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button type="button" className="player-btn" onClick={player.next} aria-label="Next track">
            <NextIcon />
          </button>
        </div>
        <p className="player-title">
          <span>{title}</span>
          <span className="player-kicker">
            {player.setName}
            {nextTitle ? ` · next ${nextTitle}` : ''}
          </span>
        </p>
        <span className="pause2play" title="pause2play" aria-label="pause2play">
          <PauseIcon />
          <span>2</span>
          <PlayIcon />
        </span>
        <span className="player-meta">
          {total > 0 ? `${pad2(player.index + 1)}/${pad2(total)}` : '00/00'}
          <span className="player-time">
            {formatTime(player.elapsed)} / {formatTime(duration)}
          </span>
        </span>
      </div>
    </aside>
  )
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
      <path d="M3 1.5v9L10.5 6Z" fill="currentColor" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
      <path d="M3 1.5h2v9H3zM7 1.5h2v9H7z" fill="currentColor" />
    </svg>
  )
}

function PrevIcon() {
  return (
    <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
      <path d="M2 2h1.4v8H2zM10 2.2 4.2 6 10 9.8Z" fill="currentColor" />
    </svg>
  )
}

function NextIcon() {
  return (
    <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
      <path d="M8.6 2H10v8H8.6zM2 2.2 7.8 6 2 9.8Z" fill="currentColor" />
    </svg>
  )
}
