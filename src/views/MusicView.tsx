import { PostActions } from '../components/PostActions.tsx'
import { IndexMark } from '../components/IndexMark.tsx'
import type { CatalogItem, MusicItem, Section } from '../data/catalog.ts'
import { useMusicLibrary } from '../hooks/useMusicLibrary.tsx'
import { useSoundCloudPlayer } from '../hooks/useSoundCloudPlayer.tsx'
import { LibraryMusicView } from './LibraryMusicView.tsx'

type MusicViewProps = {
  section: Section
  item: CatalogItem
  itemIndex: number
}

function isMusicItem(item: CatalogItem): item is MusicItem {
  return item.kind === 'music'
}

export function MusicView({ section, item, itemIndex }: MusicViewProps) {
  const { publicReady, library } = useMusicLibrary()
  const { setMusicSlot, loadUrl } = useSoundCloudPlayer()

  if (publicReady) {
    const playlists = library.playlists.filter((playlist) => playlist.visible)
    const index = Math.max(
      1,
      playlists.findIndex((playlist) => playlist.id === item.id) + 1,
    )
    return <LibraryMusicView playlistId={item.id} itemIndex={index || itemIndex} />
  }

  if (!isMusicItem(item)) {
    return null
  }

  return (
    <article className="folio is-music">
      <div className="sheet-head">
        <p className="folio-section">{section.indexLabel}</p>
        <IndexMark
          n={itemIndex}
          of={section.items.length}
          className="sheet-index"
        />
      </div>
      <h1 className="folio-title">{section.label}</h1>
      <p className="folio-kicker">{item.kicker}</p>
      <h2 className="folio-entry">{item.title}</h2>
      <p className="folio-deck">{item.note}</p>

      <figure
        className="sc-embed"
        ref={(node) => {
          setMusicSlot(node)
          loadUrl(item.soundcloudUrl)
        }}
      />
      <p className="sc-open">
        <a href={item.soundcloudUrl} target="_blank" rel="noreferrer">
          Open on SoundCloud
        </a>
      </p>
      <PostActions />
    </article>
  )
}
