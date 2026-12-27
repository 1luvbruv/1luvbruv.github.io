import type { CatalogItem, Section } from '../data/catalog.ts'
import { navigate } from '../lib/route.ts'
import { IndexMark, pad2 } from './IndexMark.tsx'

type SideListProps = {
  section: Section
  itemId: string
  itemIndex: number
  collapsed: boolean
  empty?: boolean
  onToggle: () => void
}

export function SideList({
  section,
  itemId,
  itemIndex,
  collapsed,
  empty = false,
  onToggle,
}: SideListProps) {
  const total = section.items.length
  return (
    <aside
      className={`side${collapsed ? ' is-collapsed' : ''}${empty ? ' is-empty' : ''}`}
    >
      <button
        type="button"
        className="side-toggle"
        onClick={onToggle}
        aria-expanded={!collapsed}
        aria-controls="section-index"
        title={collapsed ? 'Show index' : 'Hide index'}
      >
        <span className="side-toggle-mark" aria-hidden="true">
          {collapsed ? '›' : '‹'}
        </span>
        <span className="side-toggle-label">
          {collapsed ? 'index' : 'hide'}
        </span>
      </button>
      <div className="side-inner" id="section-index" aria-hidden={collapsed}>
        {empty ? null : (
          <>
            <div className="side-head">
              <p className="side-kicker">Index</p>
              <IndexMark n={itemIndex} of={total} />
            </div>
            <h2 className="side-title">{section.indexLabel}</h2>
            <p className="side-deck">{section.deck}</p>
            <ol className="side-list">
              {section.items.map((item, index) => (
                <li key={item.id}>
                  <a
                    href={`#/${section.id}/${item.id}`}
                    className={item.id === itemId ? 'is-active' : undefined}
                    aria-current={item.id === itemId ? 'page' : undefined}
                    onClick={(event) => {
                      event.preventDefault()
                      navigate(section.id, item.id)
                    }}
                  >
                    <span className="side-num">
                      {pad2(index + 1)}/{pad2(total)}
                    </span>
                    <span className="side-copy">
                      <span className="side-item-title">{item.title}</span>
                      <span className="side-item-kicker">{itemKicker(item)}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            <p className="side-hint">
              Add an entry in <code>src/data/catalog.ts</code>.
            </p>
          </>
        )}
      </div>
    </aside>
  )
}

function itemKicker(item: CatalogItem): string {
  return item.kicker
}
