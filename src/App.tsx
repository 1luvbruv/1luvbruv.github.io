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

export default function App() {
  const route = useRoute()
  const section = getSection(route.sectionId)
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

  return (
    <SoundCloudPlayerProvider>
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
    </SoundCloudPlayerProvider>
  )
}
