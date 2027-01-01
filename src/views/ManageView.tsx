import { useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react'
import {
  ARTWORK_EXTENSIONS,
  ARTWORK_PLACEHOLDER,
  AUDIO_EXTENSIONS,
  EMPTY_LIBRARY,
  MUSIC_SOFT_LIMIT_KB,
  fileExtension,
  libraryFileUrl,
  nowIso,
  orderedPlaylists,
  slugify,
  trackArtworkUrl,
  uniqueId,
  type Library,
  type LibraryPlaylist,
  type LibraryTrack,
  type PlaylistLayout,
} from '../data/library.ts'
import {
  clearManageToken,
  deleteRepoFile,
  fetchLibraryFile,
  fetchRepoInfo,
  putLibraryFile,
  readAudioDuration,
  readManageToken,
  storeManageToken,
  uploadRepoFile,
} from '../lib/githubMusic.ts'
import {
  cancelAudioConversion,
  prepareUploadAudio,
  titleFromFileName,
} from '../lib/convertAudio.ts'

const TOKEN_HELP = 'https://github.com/settings/personal-access-tokens/new'

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list
  const next = list.slice()
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

function useFilePreview(file: File | null): string | null {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [url])
  return url
}

function defaultArtworkUrl(library: Library): string {
  if (!library.defaultArtwork) return ARTWORK_PLACEHOLDER
  return libraryFileUrl(library.defaultArtwork, library.defaultArtwork)
}

export function ManageView() {
  const [token, setToken] = useState(() => readManageToken())
  const [draftToken, setDraftToken] = useState('')
  const [library, setLibrary] = useState<Library>(EMPTY_LIBRARY)
  const [sha, setSha] = useState('')
  const [repoSize, setRepoSize] = useState<number | null>(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [progress, setProgress] = useState<number | null>(null)
  const [convertProgress, setConvertProgress] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const convertAbort = useRef<AbortController | null>(null)

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const previous = document.title
    document.title = 'Manage music'
    return () => {
      meta.remove()
      document.title = previous
    }
  }, [])

  const refresh = async (activeToken = token) => {
    if (!activeToken) return
    const [file, repo] = await Promise.all([
      fetchLibraryFile(activeToken),
      fetchRepoInfo(activeToken),
    ])
    setLibrary(file.library)
    setSha(file.sha)
    setRepoSize(repo.size)
  }

  useEffect(() => {
    if (!token) return
    void refresh(token).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : 'Could not load the library')
    })
  }, [token])

  const saveLibrary = async (next: Library, message: string) => {
    const nextSha = await putLibraryFile(token, next, sha, message)
    setLibrary(next)
    setSha(nextSha)
    setStatus('Saved. Changes appear on the site about a minute after saving.')
  }

  const run = async (work: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await work()
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setBusy(false)
      setProgress(null)
      setConvertProgress(null)
      convertAbort.current = null
    }
  }

  const beginConvert = () => {
    convertAbort.current?.abort()
    const controller = new AbortController()
    convertAbort.current = controller
    return controller
  }

  const cancelConvert = () => {
    convertAbort.current?.abort()
    cancelAudioConversion()
  }

  const onSignIn = (event: FormEvent) => {
    event.preventDefault()
    const next = draftToken.trim()
    if (!next) return
    storeManageToken(next)
    setToken(next)
    setDraftToken('')
  }

  const sizeRatio = repoSize == null ? 0 : repoSize / MUSIC_SOFT_LIMIT_KB
  const playlists = useMemo(() => orderedPlaylists(library), [library])

  if (!token) {
    return (
      <article className="folio is-manage">
        <h1 className="folio-title">manage</h1>
        <p className="folio-deck">
          Sign in with a GitHub fine-grained token for the music library. The
          token stays in this browser only.
        </p>
        <ol className="manage-steps">
          <li>
            Open{' '}
            <a href={TOKEN_HELP} target="_blank" rel="noreferrer">
              GitHub token settings
            </a>
            .
          </li>
          <li>Choose a name, then set Resource owner to 1luvbruv.</li>
          <li>Under Repository access, select only rrrtfolio-music.</li>
          <li>Set Contents to Read and write. Leave the other permissions off.</li>
          <li>Generate the token and paste it below.</li>
        </ol>
        <form className="manage-form" onSubmit={onSignIn}>
          <label>
            Token
            <input
              type="password"
              autoComplete="off"
              value={draftToken}
              onChange={(event) => setDraftToken(event.target.value)}
            />
          </label>
          <button type="submit" className="post-action-btn">
            SIGN IN
          </button>
        </form>
      </article>
    )
  }

  return (
    <article className="folio is-manage">
      <div className="manage-head">
        <div className="manage-head-copy">
          <h1 className="folio-title">manage</h1>
          <p className="folio-deck">
            Changes appear about a minute after saving, once GitHub Pages rebuilds.
          </p>
          {repoSize != null ? (
            <p className={`manage-size${sizeRatio >= 0.8 ? ' is-warn' : ''}`}>
              Repo size {repoSize} KB of about {MUSIC_SOFT_LIMIT_KB} KB
              {sizeRatio >= 0.8 ? ' — above 80% of the soft limit.' : '.'}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          className="post-action-btn"
          onClick={() => {
            clearManageToken()
            setToken('')
            setLibrary(EMPTY_LIBRARY)
          }}
        >
          SIGN OUT
        </button>
      </div>
      {status ? <p className="manage-status">{status}</p> : null}
      {error ? <p className="manage-error">{error}</p> : null}

      <div className="manage-columns">
        <div className="manage-col">
          <UploadTrackForm
            busy={busy}
            library={library}
            convertProgress={convertProgress}
            uploadProgress={progress}
            onCancelConvert={cancelConvert}
            onSubmit={(payload) =>
              run(async () => {
                const controller = beginConvert()
                await uploadNewTrack(
                  token,
                  library,
                  sha,
                  payload,
                  setProgress,
                  setConvertProgress,
                  controller.signal,
                  saveLibrary,
                )
              })
            }
          />

          <section className="manage-block">
            <h2 className="folio-entry">Tracks</h2>
            {library.tracks.map((track) => (
              <TrackEditor
                key={track.id}
                track={track}
                library={library}
                busy={busy}
                onSave={(patch) =>
                  run(async () => {
                    const next = {
                      ...library,
                      tracks: library.tracks.map((entry) =>
                        entry.id === track.id
                          ? { ...entry, ...patch, updatedAt: nowIso() }
                          : entry,
                      ),
                    }
                    await saveLibrary(next, `Edit ${track.title}`)
                  })
                }
                onReplace={(file, versionLabel) =>
                  run(async () => {
                    const controller = beginConvert()
                    await replaceTrack(
                      token,
                      library,
                      track,
                      file,
                      versionLabel,
                      setProgress,
                      setConvertProgress,
                      controller.signal,
                    )
                  })
                }
                onArtwork={(file) =>
                  run(async () => {
                    const ext = fileExtension(file.name)
                    const path = `artwork/${track.id}-v${Date.now()}.${ext}`
                    await uploadRepoFile(token, path, file, `Artwork for ${track.title}`, setProgress, track.artwork)
                    const latest = await fetchLibraryFile(token)
                    await saveLibrary(
                      {
                        ...latest.library,
                        tracks: latest.library.tracks.map((entry) =>
                          entry.id === track.id
                            ? { ...entry, artwork: path, updatedAt: nowIso() }
                            : entry,
                        ),
                      },
                      `Set artwork for ${track.title}`,
                    )
                  })
                }
                onRemoveArtwork={() =>
                  run(async () => {
                    if (track.artwork) await deleteRepoFile(token, track.artwork, `Remove artwork for ${track.title}`)
                    const latest = await fetchLibraryFile(token)
                    await saveLibrary(
                      {
                        ...latest.library,
                        tracks: latest.library.tracks.map((entry) =>
                          entry.id === track.id
                            ? { ...entry, artwork: undefined, updatedAt: nowIso() }
                            : entry,
                        ),
                      },
                      `Remove artwork for ${track.title}`,
                    )
                  })
                }
                onDelete={() =>
                  run(async () => {
                    await deleteRepoFile(token, track.file, `Delete ${track.title}`)
                    if (track.artwork) {
                      await deleteRepoFile(token, track.artwork, `Delete artwork for ${track.title}`)
                    }
                    const latest = await fetchLibraryFile(token)
                    await saveLibrary(
                      {
                        ...latest.library,
                        tracks: latest.library.tracks.filter((entry) => entry.id !== track.id),
                        playlists: latest.library.playlists.map((playlist) => ({
                          ...playlist,
                          trackIds: playlist.trackIds.filter((id) => id !== track.id),
                        })),
                      },
                      `Delete ${track.title}`,
                    )
                  })
                }
              />
            ))}
          </section>

          <DefaultArtworkForm
            busy={busy}
            library={library}
            onSubmit={(file) =>
              run(async () => {
                const ext = fileExtension(file.name)
                const path = `artwork/default-v${Date.now()}.${ext}`
                await uploadRepoFile(token, path, file, 'Update default artwork', setProgress, library.defaultArtwork ?? undefined)
                const latest = await fetchLibraryFile(token)
                await saveLibrary(
                  { ...latest.library, defaultArtwork: path },
                  'Set default artwork',
                )
              })
            }
          />
        </div>

        <div className="manage-col">
          <section className="manage-block">
            <h2 className="folio-entry">Playlists</h2>
            <PlaylistCreateForm
              busy={busy}
              onSubmit={(title) =>
                run(async () => {
                  const id = uniqueId(slugify(title), library.playlists.map((playlist) => playlist.id))
                  const playlist: LibraryPlaylist = {
                    id,
                    title,
                    trackIds: [],
                    layout: 'list',
                    visible: true,
                  }
                  await saveLibrary(
                    {
                      ...library,
                      playlists: [...library.playlists, playlist],
                      display: {
                        playlistOrder: [...library.display.playlistOrder, id],
                      },
                    },
                    `Create playlist ${title}`,
                  )
                })
              }
            />
            {playlists.map((playlist, index) => (
              <PlaylistEditor
                key={playlist.id}
                playlist={playlist}
                tracks={library.tracks}
                busy={busy}
                onChange={(patch) =>
                  run(async () => {
                    await saveLibrary(
                      {
                        ...library,
                        playlists: library.playlists.map((entry) =>
                          entry.id === playlist.id ? { ...entry, ...patch } : entry,
                        ),
                      },
                      `Edit playlist ${playlist.title}`,
                    )
                  })
                }
                onMove={(dir) =>
                  run(async () => {
                    const order = playlists.map((entry) => entry.id)
                    await saveLibrary(
                      {
                        ...library,
                        display: { playlistOrder: moveItem(order, index, index + dir) },
                      },
                      'Reorder playlists',
                    )
                  })
                }
                onDelete={() =>
                  run(async () => {
                    await saveLibrary(
                      {
                        ...library,
                        playlists: library.playlists.filter((entry) => entry.id !== playlist.id),
                        display: {
                          playlistOrder: library.display.playlistOrder.filter(
                            (id) => id !== playlist.id,
                          ),
                        },
                      },
                      `Delete playlist ${playlist.title}`,
                    )
                  })
                }
                onCover={(file) =>
                  run(async () => {
                    const ext = fileExtension(file.name)
                    const path = `artwork/playlist-${playlist.id}-v${Date.now()}.${ext}`
                    await uploadRepoFile(token, path, file, `Cover for ${playlist.title}`, setProgress, playlist.cover)
                    const latest = await fetchLibraryFile(token)
                    await saveLibrary(
                      {
                        ...latest.library,
                        playlists: latest.library.playlists.map((entry) =>
                          entry.id === playlist.id ? { ...entry, cover: path } : entry,
                        ),
                      },
                      `Set cover for ${playlist.title}`,
                    )
                  })
                }
              />
            ))}
          </section>
        </div>
      </div>
    </article>
  )
}

async function uploadNewTrack(
  token: string,
  library: Library,
  sha: string,
  payload: {
    file: File
    title: string
    artist: string
    artwork: File | null
    downloadable: boolean
  },
  setProgress: (value: number | null) => void,
  setConvertProgress: (value: number | null) => void,
  signal: AbortSignal,
  saveLibrary: (library: Library, message: string) => Promise<void>,
) {
  const ext = fileExtension(payload.file.name)
  if (!AUDIO_EXTENSIONS.includes(ext as (typeof AUDIO_EXTENSIONS)[number])) {
    throw new Error('Use mp3, wav, flac, m4a, aac, ogg, aif, or aiff.')
  }
  const file = await prepareUploadAudio(payload.file, {
    signal,
    onConvertProgress: (ratio) => setConvertProgress(ratio),
  })
  setConvertProgress(null)
  const storedExt = fileExtension(file.name)
  const id = uniqueId(slugify(payload.title), library.tracks.map((track) => track.id))
  const path = `tracks/${id}-v1.${storedExt}`
  await uploadRepoFile(token, path, file, `Upload ${payload.title}`, setProgress)
  let artwork: string | undefined
  if (payload.artwork) {
    const artExt = fileExtension(payload.artwork.name)
    if (!ARTWORK_EXTENSIONS.includes(artExt as (typeof ARTWORK_EXTENSIONS)[number])) {
      throw new Error('Artwork must be jpg, png, or webp.')
    }
    artwork = `artwork/${id}-v1.${artExt}`
    await uploadRepoFile(token, artwork, payload.artwork, `Artwork for ${payload.title}`, setProgress)
  }
  const durationSec = await readAudioDuration(file)
  const stamp = nowIso()
  const track: LibraryTrack = {
    id,
    title: payload.title,
    artist: payload.artist || undefined,
    file: path,
    version: 1,
    artwork,
    downloadable: payload.downloadable,
    durationSec,
    addedAt: stamp,
    updatedAt: stamp,
  }
  const latest = await fetchLibraryFile(token)
  await putLibraryFile(
    token,
    { ...latest.library, tracks: [...latest.library.tracks, track] },
    latest.sha,
    `Add track ${payload.title}`,
  )
  void sha
  void saveLibrary
}

async function replaceTrack(
  token: string,
  library: Library,
  track: LibraryTrack,
  file: File,
  versionLabel: string,
  setProgress: (value: number | null) => void,
  setConvertProgress: (value: number | null) => void,
  signal: AbortSignal,
) {
  const ext = fileExtension(file.name)
  if (!AUDIO_EXTENSIONS.includes(ext as (typeof AUDIO_EXTENSIONS)[number])) {
    throw new Error('Use mp3, wav, flac, m4a, aac, ogg, aif, or aiff.')
  }
  const prepared = await prepareUploadAudio(file, {
    signal,
    onConvertProgress: (ratio) => setConvertProgress(ratio),
  })
  setConvertProgress(null)
  const storedExt = fileExtension(prepared.name)
  const version = track.version + 1
  const path = `tracks/${track.id}-v${version}.${storedExt}`
  await uploadRepoFile(token, path, prepared, `Replace ${track.title}`, setProgress, track.file)
  const durationSec = await readAudioDuration(prepared)
  const latest = await fetchLibraryFile(token)
  await putLibraryFile(
    token,
    {
      ...latest.library,
      tracks: latest.library.tracks.map((entry) =>
        entry.id === track.id
          ? {
              ...entry,
              file: path,
              version,
              versionLabel: versionLabel || undefined,
              durationSec,
              updatedAt: nowIso(),
            }
          : entry,
      ),
    },
    latest.sha,
    `Replace ${track.title}`,
  )
  void library
}

function UploadTrackForm({
  busy,
  library,
  convertProgress,
  uploadProgress,
  onCancelConvert,
  onSubmit,
}: {
  busy: boolean
  library: Library
  convertProgress: number | null
  uploadProgress: number | null
  onCancelConvert: () => void
  onSubmit: (payload: {
    file: File
    title: string
    artist: string
    artwork: File | null
    downloadable: boolean
  }) => void
}) {
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [downloadable, setDownloadable] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [artwork, setArtwork] = useState<File | null>(null)
  const artworkPreview = useFilePreview(artwork)
  const previewSrc = artworkPreview ?? defaultArtworkUrl(library)
  return (
    <form
      className="manage-form manage-block"
      onSubmit={(event) => {
        event.preventDefault()
        if (!file || !title.trim()) return
        onSubmit({
          file,
          title: title.trim(),
          artist: artist.trim(),
          artwork,
          downloadable,
        })
      }}
    >
      <h2 className="folio-entry">Add track</h2>
      <div className="manage-split">
        <div className="manage-split-main">
          <label>
            Audio
            <input
              type="file"
              accept=".mp3,.wav,.flac,.m4a,.aac,.ogg,.aif,.aiff,audio/*"
              onChange={(event) => {
                const next = event.target.files?.[0] ?? null
                setFile(next)
                if (next && !title.trim()) setTitle(titleFromFileName(next.name))
              }}
            />
          </label>
          <div className="manage-pair">
            <label>
              Title
              <input value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
            <label>
              Artist
              <input value={artist} onChange={(event) => setArtist(event.target.value)} />
            </label>
          </div>
          <div className="manage-row">
            <label className="manage-check">
              <input
                type="checkbox"
                checked={downloadable}
                onChange={(event) => setDownloadable(event.target.checked)}
              />
              Downloadable
            </label>
            <button type="submit" className="post-action-btn" disabled={busy}>
              UPLOAD
            </button>
          </div>
          {convertProgress != null ? (
            <div className="manage-convert">
              <p className="manage-progress">CONVERTING {Math.round(convertProgress * 100)}%</p>
              <div
                className="manage-progress-bar"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(convertProgress * 100)}
              >
                <span style={{ width: `${Math.round(convertProgress * 100)}%` }} />
              </div>
              <button type="button" className="post-action-btn" onClick={onCancelConvert}>
                CANCEL
              </button>
            </div>
          ) : uploadProgress != null ? (
            <p className="manage-progress">Upload {Math.round(uploadProgress * 100)}%</p>
          ) : null}
        </div>
        <div className="manage-art-side">
          <img className="manage-thumb is-preview" src={previewSrc} alt="" />
          <label>
            Artwork
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/*"
              onChange={(event) => setArtwork(event.target.files?.[0] ?? null)}
            />
            <span className="manage-hint">optional, uses default artwork if empty</span>
          </label>
        </div>
      </div>
    </form>
  )
}

function DefaultArtworkForm({
  busy,
  library,
  onSubmit,
}: {
  busy: boolean
  library: Library
  onSubmit: (file: File) => void
}) {
  const [file, setFile] = useState<File | null>(null)
  const preview = useFilePreview(file)
  return (
    <details className="manage-default-art manage-block">
      <summary>
        <img className="manage-thumb is-small" src={preview ?? defaultArtworkUrl(library)} alt="" />
        <span>Default artwork</span>
      </summary>
      <form
        className="manage-form"
        onSubmit={(event) => {
          event.preventDefault()
          if (file) onSubmit(file)
        }}
      >
        <div className="manage-row">
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/*"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          <button type="submit" className="post-action-btn" disabled={busy}>
            SAVE ARTWORK
          </button>
        </div>
      </form>
    </details>
  )
}

function TrackEditor({
  track,
  library,
  busy,
  onSave,
  onReplace,
  onArtwork,
  onRemoveArtwork,
  onDelete,
}: {
  track: LibraryTrack
  library: Library
  busy: boolean
  onSave: (patch: Partial<LibraryTrack>) => void
  onReplace: (file: File, versionLabel: string) => void
  onArtwork: (file: File) => void
  onRemoveArtwork: () => void
  onDelete: () => void
}) {
  const [title, setTitle] = useState(track.title)
  const [artist, setArtist] = useState(track.artist ?? '')
  const [downloadable, setDownloadable] = useState(track.downloadable)
  const [versionLabel, setVersionLabel] = useState(track.versionLabel ?? '')
  const [replaceFile, setReplaceFile] = useState<File | null>(null)
  const [artwork, setArtwork] = useState<File | null>(null)
  const artworkPreview = useFilePreview(artwork)
  const thumb = artworkPreview ?? trackArtworkUrl(library, track)
  return (
    <div className="manage-card manage-track">
      <div className="manage-track-head">
        <img className="manage-thumb" src={thumb} alt="" />
        <div className="manage-track-copy">
          <p className="manage-track-name">{track.title}</p>
          <p className="manage-card-kicker">
            v{track.version}
            {track.versionLabel ? ` · ${track.versionLabel}` : ''}
            {track.downloadable ? ' · downloadable' : ''}
          </p>
        </div>
        <div className="manage-row manage-track-actions">
          <label className="manage-file-btn">
            REPLACE
            <input
              type="file"
              accept=".mp3,.wav,.flac,.m4a,.aac,.ogg,.aif,.aiff,audio/*"
              onChange={(event) => setReplaceFile(event.target.files?.[0] ?? null)}
            />
          </label>
          <button
            type="button"
            className={`post-action-btn${downloadable ? ' is-open' : ''}`}
            disabled={busy}
            onClick={() => {
              const next = !downloadable
              setDownloadable(next)
              onSave({
                title: title.trim() || track.title,
                artist: artist.trim() || undefined,
                downloadable: next,
              })
            }}
          >
            DOWNLOAD
          </button>
          <button type="button" className="post-action-btn" disabled={busy} onClick={onDelete}>
            DELETE
          </button>
        </div>
      </div>
      <div className="manage-pair">
        <label>
          Title
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label>
          Artist
          <input value={artist} onChange={(event) => setArtist(event.target.value)} />
        </label>
      </div>
      <div className="manage-pair">
        <label>
          Version label
          <input
            value={versionLabel}
            onChange={(event) => setVersionLabel(event.target.value)}
          />
        </label>
        <label>
          Artwork
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/*"
            onChange={(event) => setArtwork(event.target.files?.[0] ?? null)}
          />
        </label>
      </div>
      <div className="manage-row">
        <button
          type="button"
          className="post-action-btn"
          disabled={busy}
          onClick={() =>
            onSave({
              title: title.trim() || track.title,
              artist: artist.trim() || undefined,
              downloadable,
            })
          }
        >
          SAVE
        </button>
        <button
          type="button"
          className="post-action-btn"
          disabled={busy || !replaceFile}
          onClick={() => replaceFile && onReplace(replaceFile, versionLabel.trim())}
        >
          REPLACE
        </button>
        <button
          type="button"
          className="post-action-btn"
          disabled={busy || !artwork}
          onClick={() => artwork && onArtwork(artwork)}
        >
          SAVE ARTWORK
        </button>
        <button
          type="button"
          className="post-action-btn"
          disabled={busy || !track.artwork}
          onClick={onRemoveArtwork}
        >
          REMOVE ARTWORK
        </button>
      </div>
    </div>
  )
}

function PlaylistCreateForm({
  busy,
  onSubmit,
}: {
  busy: boolean
  onSubmit: (title: string) => void
}) {
  const [title, setTitle] = useState('')
  return (
    <form
      className="manage-form manage-create"
      onSubmit={(event) => {
        event.preventDefault()
        if (!title.trim()) return
        onSubmit(title.trim())
        setTitle('')
      }}
    >
      <label className="manage-inline">
        New playlist
        <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <button type="submit" className="post-action-btn" disabled={busy}>
        CREATE
      </button>
    </form>
  )
}

function PlaylistEditor({
  playlist,
  tracks,
  busy,
  onChange,
  onMove,
  onDelete,
  onCover,
}: {
  playlist: LibraryPlaylist
  tracks: LibraryTrack[]
  busy: boolean
  onChange: (patch: Partial<LibraryPlaylist>) => void
  onMove: (dir: number) => void
  onDelete: () => void
  onCover: (file: File) => void
}) {
  const [title, setTitle] = useState(playlist.title)
  const [description, setDescription] = useState(playlist.description ?? '')
  const [cover, setCover] = useState<File | null>(null)
  const coverPreview = useFilePreview(cover)
  const unused = tracks.filter((track) => !playlist.trackIds.includes(track.id))
  const coverSrc =
    coverPreview ??
    (playlist.cover ? libraryFileUrl(playlist.cover, playlist.cover) : ARTWORK_PLACEHOLDER)

  const reorder = (from: number, to: number) => {
    onChange({ trackIds: moveItem(playlist.trackIds, from, to) })
  }

  const onDrop = (event: DragEvent<HTMLLIElement>, to: number) => {
    event.preventDefault()
    const from = Number(event.dataTransfer.getData('text/plain'))
    if (Number.isFinite(from)) reorder(from, to)
  }

  return (
    <div className="manage-card manage-playlist">
      <div className="manage-split">
        <div className="manage-split-main">
          <div className="manage-pair">
            <label>
              Title
              <input value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
            <label>
              Description
              <input
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
          </div>
          <div className="manage-row">
            <label className="manage-inline">
              Layout
              <select
                value={playlist.layout}
                onChange={(event) =>
                  onChange({ layout: event.target.value as PlaylistLayout })
                }
              >
                <option value="list">list</option>
                <option value="grid">grid</option>
                <option value="compact">compact</option>
              </select>
            </label>
            <label className="manage-check">
              <input
                type="checkbox"
                checked={playlist.visible}
                onChange={(event) => onChange({ visible: event.target.checked })}
              />
              Visible
            </label>
          </div>
          <div className="manage-row">
            <button
              type="button"
              className="post-action-btn"
              disabled={busy}
              onClick={() =>
                onChange({
                  title: title.trim() || playlist.title,
                  description: description.trim() || undefined,
                })
              }
            >
              SAVE
            </button>
            <button type="button" className="post-action-btn" disabled={busy} onClick={() => onMove(-1)}>
              UP
            </button>
            <button type="button" className="post-action-btn" disabled={busy} onClick={() => onMove(1)}>
              DOWN
            </button>
            <button type="button" className="post-action-btn" disabled={busy} onClick={onDelete}>
              DELETE
            </button>
          </div>
        </div>
        <div className="manage-art-side">
          <img className="manage-thumb is-preview" src={coverSrc} alt="" />
          <label>
            Cover
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/*"
              onChange={(event) => setCover(event.target.files?.[0] ?? null)}
            />
          </label>
          <button
            type="button"
            className="post-action-btn"
            disabled={busy || !cover}
            onClick={() => cover && onCover(cover)}
          >
            SAVE COVER
          </button>
        </div>
      </div>
      <ol className="manage-track-order">
        {playlist.trackIds.map((id, index) => {
          const track = tracks.find((entry) => entry.id === id)
          return (
            <li
              key={id}
              draggable
              onDragStart={(event) => event.dataTransfer.setData('text/plain', String(index))}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => onDrop(event, index)}
            >
              <span>{track?.title ?? id}</span>
              <button type="button" className="post-action-btn" onClick={() => reorder(index, index - 1)}>
                UP
              </button>
              <button type="button" className="post-action-btn" onClick={() => reorder(index, index + 1)}>
                DOWN
              </button>
              <button
                type="button"
                className="post-action-btn"
                onClick={() =>
                  onChange({
                    trackIds: playlist.trackIds.filter((trackId) => trackId !== id),
                  })
                }
              >
                REMOVE
              </button>
            </li>
          )
        })}
      </ol>
      <label className="manage-add-track">
        Add track
        <select
          defaultValue=""
          disabled={busy || unused.length === 0}
          onChange={(event) => {
            const id = event.target.value
            if (!id) return
            onChange({ trackIds: [...playlist.trackIds, id] })
            event.target.value = ''
          }}
        >
          <option value="">
            {unused.length === 0 ? 'No tracks left to add' : 'Choose a track'}
          </option>
          {unused.map((track) => (
            <option key={track.id} value={track.id}>
              {track.title}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
