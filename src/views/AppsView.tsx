import { CreditsBlock } from '../components/CreditsBlock.tsx'
import { IndexMark } from '../components/IndexMark.tsx'
import {
  appsIn,
  type AppItem,
  type CatalogItem,
  type Section,
} from '../data/catalog.ts'
import { navigate } from '../lib/route.ts'

type AppsViewProps = {
  section: Section
  item: CatalogItem
  itemIndex: number
}

export function AppsView({ section, item, itemIndex }: AppsViewProps) {
  const apps = appsIn(section)

  if (item.kind === 'app') {
    return (
      <AppFeature
        app={item}
        itemIndex={itemIndex}
        total={section.items.length}
      />
    )
  }

  const overviewCredits = item.kind === 'apps-overview' ? item.credits : undefined

  return (
    <article className="apps">
      <header className="apps-head">
        <div className="sheet-head">
          <p className="folio-section">3apps</p>
          <IndexMark
            n={itemIndex}
            of={section.items.length}
            className="sheet-index"
          />
        </div>
        <h1 className="folio-title">3apps</h1>
        <p className="apps-tagline">
          Small, self-made web apps by Tom. Free, no sign-up — they run right in
          your browser.
        </p>
      </header>
      <ul className="apps-grid">
        {apps.map((app, index) => (
          <li key={app.id}>
            <a
              className="app-card"
              href={`#/3apps/${app.id}`}
              onClick={(event) => {
                event.preventDefault()
                navigate('3apps', app.id)
              }}
            >
              <figure className="app-shot">
                <img src={app.image} alt={`${app.title} screenshot`} />
              </figure>
              <div className="app-card-copy">
                <p className="app-kicker">{app.kicker}</p>
                <IndexMark
                  n={index + 1}
                  of={apps.length}
                  className="shot-index"
                />
                <h2>{app.title}</h2>
                <p>{app.description}</p>
                <TagList tags={app.tags.slice(0, 4)} more={app.tags.length - 4} />
              </div>
            </a>
          </li>
        ))}
      </ul>
      <CreditsBlock credits={overviewCredits} />
    </article>
  )
}

function AppFeature({
  app,
  itemIndex,
  total,
}: {
  app: AppItem
  itemIndex: number
  total: number
}) {
  return (
    <article className="app-feature">
      <div className="sheet-head">
        <p className="folio-section">3apps</p>
        <IndexMark n={itemIndex} of={total} className="sheet-index" />
      </div>
      <p className="folio-kicker">{app.kicker}</p>
      <h1 className="folio-title">{app.title}</h1>
      <p className="folio-deck">{app.description}</p>
      <p className="app-actions">
        <a className="open-app" href={app.url} target="_blank" rel="noreferrer">
          Open app ↗
        </a>
      </p>
      <figure className="app-hero">
        <img src={app.image} alt={`${app.title} screenshot`} />
      </figure>
      <ul className="tag-list is-feature">
        {app.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      <CreditsBlock credits={app.credits} />
    </article>
  )
}

function TagList({ tags, more }: { tags: string[]; more: number }) {
  return (
    <ul className="tag-list">
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
      {more > 0 ? <li className="tag-more">+{more}</li> : null}
    </ul>
  )
}
