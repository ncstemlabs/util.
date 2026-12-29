import { Pin, PinFill } from '../icons.jsx'
import { categoryById } from '../tools/registry.js'

export default function ToolCard({ tool, isPinned, showCategory = false, onOpen, onTogglePin, index = 0 }) {
  const { Icon } = tool
  const category = categoryById[tool.category]
  return (
    <article className="tile" style={{ '--c': tool.color, '--i': Math.min(index, 12) }}>
      <button type="button" className="tile-main" data-tool={tool.id} onClick={() => onOpen(tool.id)} aria-label={`Open ${tool.name}`}>
        <span className="tile-icon" aria-hidden="true"><Icon size={22} /></span>
        <span className="tile-text">
          <span className="tile-name">{tool.name}</span>
          <span className="tile-tag">{tool.tagline}</span>
        </span>
      </button>
      <div className="tile-foot">
        {showCategory && category && <span className="tile-cat">{category.name}</span>}
        <button
          type="button"
          className={`pin-btn ${isPinned ? 'on' : ''}`}
          aria-pressed={!!isPinned}
          aria-label={isPinned ? `Pinned: unpin ${tool.name} from the top` : `Pin ${tool.name} to the top`}
          title={isPinned ? 'Unpin from the top' : 'Pin to the top'}
          onClick={(e) => {
            if (e.detail > 1) return // ignore the second click of a double-click
            onTogglePin(tool.id)
          }}
        >
          {isPinned ? <PinFill size={14} /> : <Pin size={14} />}
          <span>{isPinned ? 'Pinned' : 'Pin'}</span>
        </button>
      </div>
    </article>
  )
}
