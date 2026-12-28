import { CreditsBlock } from '../components/CreditsBlock.tsx'
import { Extruded3DText } from '../components/Extruded3DText.tsx'
import { IndexMark } from '../components/IndexMark.tsx'
import { InkPlate } from '../components/InkPlate.tsx'
import type { CatalogItem, Section } from '../data/catalog.ts'
import { isArtSection } from '../data/ink.ts'

type PlaceholderStageProps = {
  section: Section
  item: CatalogItem
  itemIndex: number
}

export function PlaceholderStage({
  section,
  item,
  itemIndex,
}: PlaceholderStageProps) {
  const note =
    'note' in item
      ? item.note
      : 'This berth is empty. Add the work in the catalog when it is ready.'
  const artId = isArtSection(section.id) ? section.id : null
  const sectionAsTitle = section.id === 'cartoons'
  const isExtruded3D = item.kind === 'concept' && item.concept === 'extruded-3d'

  return (
    <article className={`folio${artId ? ' is-art' : ''}`}>
      <div className="sheet-head">
        <p className="folio-section">{section.indexLabel}</p>
        <IndexMark n={itemIndex} of={section.items.length} className="sheet-index" />
      </div>
      {sectionAsTitle ? (
        <>
          <h1 className="folio-title">{section.label}</h1>
          <p className="folio-kicker">{item.kicker}</p>
          <h2 className="folio-entry">{item.title}</h2>
        </>
      ) : (
        <>
          <p className="folio-kicker">{item.kicker}</p>
          <h1 className="folio-title">{item.title}</h1>
        </>
      )}
      <p className="folio-deck">{section.deck}</p>
      {isExtruded3D ? (
        <Extruded3DText />
      ) : artId ? (
        <InkPlate
          kind={artId}
          title={item.title}
          index={itemIndex}
          of={section.items.length}
        />
      ) : (
        <div className="folio-rule" />
      )}
      <p className="folio-note">{note}</p>
      {item.kind === 'concept' && item.href ? (
        <p className="folio-source">
          <a href={item.href} target="_blank" rel="noreferrer">
            {item.hrefLabel ?? item.href}
          </a>
        </p>
      ) : null}
      {!isExtruded3D ? (
        <p className="folio-meta">
          Reserved in <code>src/data/catalog.ts</code> — steal, rework, remix.
        </p>
      ) : null}
      <CreditsBlock credits={item.credits} />
    </article>
  )
}
