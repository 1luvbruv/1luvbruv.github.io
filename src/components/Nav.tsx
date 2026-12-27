import { SECTIONS, type SectionId } from '../data/catalog.ts'
import { navigate } from '../lib/route.ts'
import { IndexMark } from './IndexMark.tsx'
import { OverflowCue } from './OverflowCue.tsx'
import { StinginRoger } from './StinginRoger.tsx'
import { ThemeSwatches } from './ThemeSwatches.tsx'
import { Vegvisir } from './Vegvisir.tsx'

type NavProps = {
  sectionId: SectionId
  sectionIndex: number
  sectionCount: number
}

export function Nav({
  sectionId,
  sectionIndex,
  sectionCount,
}: NavProps) {
  return (
    <header className="nav">
      <div className="brand">
        <a
          className="wordmark"
          href="#/concepts/dynamic-text"
          onClick={(event) => {
            event.preventDefault()
            navigate('concepts', 'dynamic-text')
          }}
        >
          <StinginRoger size={48} title="Stingin' Roger" />
          <span className="wordmark-copy">
            <span className="wordmark-line">
              <span className="wordmark-mark">Rrrtfolio</span>
            </span>
            <span className="wordmark-sub">314R8ED</span>
          </span>
        </a>
      </div>
      <div className="nav-tray">
        <OverflowCue
          className="nav-overflow"
          scrollerClassName="nav-list"
          scrollerAs="nav"
          ariaLabel="314R8ED"
          activeSelector="a.is-active"
          scrollKey={sectionId}
        >
          {SECTIONS.map((section) => {
            const itemId =
              section.id === 'concepts' ? 'dynamic-text' : section.items[0].id
            const active = section.id === sectionId
            return (
              <a
                key={section.id}
                href={`#/${section.id}/${itemId}`}
                className={active ? 'is-active' : undefined}
                aria-current={active ? 'page' : undefined}
                onClick={(event) => {
                  event.preventDefault()
                  navigate(section.id, itemId)
                }}
              >
                {section.label}
              </a>
            )
          })}
        </OverflowCue>
        <div className="nav-end">
          <Vegvisir />
          <IndexMark n={sectionIndex} of={sectionCount} className="nav-index" />
          <ThemeSwatches />
        </div>
      </div>
    </header>
  )
}
