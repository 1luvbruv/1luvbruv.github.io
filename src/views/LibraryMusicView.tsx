import { PostActions } from '../components/PostActions.tsx'
import { IndexMark } from '../components/IndexMark.tsx'
import {
  libraryFileUrl,
  playlistTracks,
  trackArtworkUrl,
  visiblePlaylists,
  type LibraryPlaylist,
} from '../data/library.ts'
import { useHtml5Player } from '../hooks/useHtml5Player.tsx'
import { useMusicLibrary } from '../hooks/useMusicLibrary.tsx'
import { navigate } from '../lib/route.ts'

type LibraryMusicViewProps = {
  playlistId: string
  itemIndex: number
}

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return ''
  const t = Math.floor(seconds)
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

export function LibraryMusicView({ playlistId, itemIndex }: LibraryMusicViewProps) {
  const { library } = useMusicLibrary()
  const player = useHtml5Player()
  const playlists = visiblePlaylists(library)
  const playlist =
    playlists.find((entry) => entry.id === playlistId) ?? playlists[0] ?? null
  const tracks = playlist ? playlistTracks(library, playlist) : []

  if (!playlist) return null

  return (
    <article className="folio is-music is-library">
      <div className="sheet-head">
        <p className="folio-section">Music</p>
        <IndexMark n={itemIndex} of={playlists.length} className="sheet-index" />
      </div>
      <h1 className="folio-title">music</h1>
      <p className="folio-kicker">{playlist.layout}</p>
      <h2 className="folio-entry">{playlist.title}</h2>
      {playlist.description ? (
        <p className="folio-deck">{playlist.description}</p>
      ) : null}

      {playlist.cover ? (
        <img
          className="library-cover"
          src={libraryFileUrl(playlist.cover)}
          alt=""
        />
      ) : null}

      <ol className={`library-tracks is-${playlist.layout}`}>
        {tracks.map((track, index) => {
          const active =
            player.setName === playlist.title && player.index === index
          return (
            <li key={track.id} className={active ? 'is-active' : undefined}>
              <button
                type="button"
                className="library-track"
                onClick={() => player.playTrack(playlist.id, track.id)}
              >
                <img
                  className="library-track-art"
                  src={trackArtworkUrl(library, track)}
                  alt=""
                  width={playlist.layout === 'compact' ? 28 : 48}
                  height={playlist.layout === 'compact' ? 28 : 48}
                />
                <span className="library-track-copy">
                  <span className="library-track-title">{track.title}</span>
                  {track.artist ? (
                    <span className="library-track-artist">{track.artist}</span>
                  ) : null}
                  {track.versionLabel ? (
                    <span className="library-track-version">{track.versionLabel}</span>
                  ) : null}
                </span>
                <span className="library-track-time">
                  {formatDuration(track.durationSec)}
                </span>
              </button>
              <div className="library-track-actions">
                <button
                  type="button"
                  className="post-action-btn"
                  onClick={() => {
                    const hash = `#/music/${playlist.id}/${track.id}`
                    const url = `${window.location.origin}${window.location.pathname}${window.location.search}${hash}`
                    void navigator.clipboard.writeText(url)
                  }}
                >
                  SHARE
                </button>
                {track.downloadable ? (
                  <a
                    className="post-action-btn"
                    href={libraryFileUrl(track.file)}
                    download={`${track.title}.${track.file.split('.').pop()}`}
                  >
                    DOWNLOAD
                  </a>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>

      {playlists.length > 1 ? (
        <p className="library-playlist-nav">
          {playlists.map((entry: LibraryPlaylist) => (
            <a
              key={entry.id}
              href={`#/music/${entry.id}`}
              className={entry.id === playlist.id ? 'is-active' : undefined}
              onClick={(event) => {
                event.preventDefault()
                navigate('music', entry.id)
              }}
            >
              {entry.title}
            </a>
          ))}
        </p>
      ) : null}

      <PostActions title={playlist.title} itemId={playlist.id} />
    </article>
  )
}
