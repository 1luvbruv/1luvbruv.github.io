import { useEffect, useState } from 'react'
import { Nav } from './components/Nav.tsx'
import { Player } from './components/Player.tsx'
import { PaperGrain } from './components/PaperGrain.tsx'
import { SideList } from './components/SideList.tsx'
import { MarkStamp } from './components/MarkStamp.tsx'
import { RuneXd } from './components/RuneXd.tsx'
import { WhisperQuote } from './components/WhisperQuote.tsx'
import { SECTIONS, getItem, getSection } from './data/catalog.ts'
import { useRoute } from './hooks/useRoute.ts'
import { AppsView } from './views/AppsView.tsx'
import { AsciiArtStage } from './views/AsciiArtStage.tsx'
import { BuZitDaeStage } from './views/BuZitDaeStage.tsx'
import { DynamicTextStage } from './views/DynamicTextStage.tsx'
import { XdScrollStage } from './views/XdScrollStage.tsx'
import { PlaceholderStage } from './views/PlaceholderStage.tsx'
import { MusicView } from './views/MusicView.tsx'
import { StickersView } from './views/StickersView.tsx'
import { ImageWarm } from './components/ImageWarm.tsx'
import { WorkStage } from './views/WorkStage.tsx'
import { SoundCloudPlayerProvider } from './hooks/useSoundCloudPlayer.tsx'
import { MusicLibraryProvider, useMusicLibrary } from './hooks/useMusicLibrary.tsx'
import { Html5PlayerProvider } from './hooks/useHtml5Player.tsx'
import { ManageView } from './views/ManageView.tsx'
import { visiblePlaylists } from './data/library.ts'
import type { CatalogItem, MusicItem, Section } from './data/catalog.ts'

function musicSectionFromLibrary(
  section: Section,
  playlists: { id: string; title: string; description?: string; layout: string }[],
): Section {
  const items: CatalogItem[] = playlists.map(
    (playlist): MusicItem => ({
      id: playlist.id,
      title: playlist.title,
      kind: 'music',
      kicker: playlist.layout,
      note: playlist.description ?? '',
      soundcloudUrl: '',
    }),
  )
  return {
    ...section,
    deck: 'Self-hosted mixes, shanties, and field recordings.',
    items: items.length > 0 ? items : section.items,
  }
}

function AppShell() {
  const route = useRoute()
  const { publicReady, library } = useMusicLibrary()
  const baseSection = getSection(route.sectionId)
  const playlists = visiblePlaylists(library)
  const section =
    publicReady && baseSection.id === 'music'
      ? musicSectionFromLibrary(baseSection, playlists)
      : baseSection
  const item = getItem(section, route.itemId)
  const sectionIndex = Math.max(
    1,
    SECTIONS.findIndex((entry) => entry.id === section.id) + 1,
  )
  const itemIndex = Math.max(
    1,
    section.items.findIndex((entry) => entry.id === item.id) + 1,
  )
  const isBleed =
    section.id === 'concepts' &&
    item.kind === 'concept' &&
    item.concept === 'dynamic-text'
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 860 : false,
  )
  const [inverted, setInverted] = useState(false)
  const emptySide = section.id === 'stickers'

  useEffect(() => {
    if (!isBleed) setInverted(false)
  }, [isBleed])

  useEffect(() => {
    if (!publicReady || route.page === 'manage' || route.sectionId !== 'music') return
    const first = playlists[0]
    if (!first) return
    const known = playlists.some((playlist) => playlist.id === route.itemId)
    if (known) return
    const next = `${window.location.pathname}${window.location.search}#/music/${first.id}`
    window.location.replace(next)
  }, [library, publicReady, route.itemId, route.page, route.sectionId])

  if (route.page === 'manage') {
    return (
      <div className="shell" data-section="manage">
        <Nav sectionId="music" sectionIndex={3} sectionCount={SECTIONS.length} />
        <div className="workspace">
          <main className="main">
            <div className="main-scroll">
              <div className="main-surface">
                <PaperGrain />
                <div className="main-body">
                  <ManageView />
                </div>
              </div>
            </div>
          </main>
        </div>
        <Player />
      </div>
    )
  }

  return (
    <div
      className={`shell${isBleed ? ' is-bleed' : ''}`}
      data-invert={inverted ? 'on' : 'off'}
      data-section={section.id}
    >
      <ImageWarm section={section} item={item} />
      <Nav
        sectionId={section.id}
        sectionIndex={sectionIndex}
        sectionCount={SECTIONS.length}
      />
      <div className={`workspace${collapsed ? ' is-collapsed' : ''}`}>
        <RuneXd />
        <MarkStamp />
        <WhisperQuote />
        <SideList
          section={section}
          itemId={item.id}
          itemIndex={itemIndex}
          collapsed={collapsed}
          empty={emptySide}
          onToggle={() => setCollapsed((value) => !value)}
        />
        <main className="main">
          <div className="main-scroll">
            <div className="main-surface">
              <PaperGrain />
              <div className="main-body">
                {isBleed ? (
                  <DynamicTextStage
                    inverted={inverted}
                    onInvert={setInverted}
                    itemIndex={itemIndex}
                    itemCount={section.items.length}
                  />
                ) : item.kind === 'concept' && item.concept === 'ascii-art' ? (
                  <AsciiArtStage
                    itemIndex={itemIndex}
                    itemCount={section.items.length}
                  />
                ) : item.kind === 'concept' && item.concept === 'xd-scroll' ? (
                  <XdScrollStage
                    itemIndex={itemIndex}
                    itemCount={section.items.length}
                  />
                ) : item.kind === 'concept' && item.concept === 'bu-zit-dae' ? (
                  <BuZitDaeStage
                    itemIndex={itemIndex}
                    itemCount={section.items.length}
                  />
                ) : section.id === 'music' ? (
                  <MusicView
                    section={section}
                    item={item}
                    itemIndex={itemIndex}
                  />
                ) : section.id === 'stickers' ? (
                  <StickersView
                    section={section}
                    item={item}
                    itemIndex={itemIndex}
                  />
                ) : section.id === '3apps' ? (
                  <AppsView
                    section={section}
                    item={item}
                    itemIndex={itemIndex}
                  />
                ) : item.kind === 'work' ? (
                  <WorkStage
                    key="cartoons-stage"
                    section={section}
                    item={item}
                    itemIndex={itemIndex}
                  />
                ) : (
                  <PlaceholderStage
                    section={section}
                    item={item}
                    itemIndex={itemIndex}
                  />
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
      <Player />
    </div>
  )
}

export default function App() {
  return (
    <MusicLibraryProvider>
      <SoundCloudPlayerProvider>
        <Html5PlayerProvider>
          <AppShell />
        </Html5PlayerProvider>
      </SoundCloudPlayerProvider>
    </MusicLibraryProvider>
  )
}
