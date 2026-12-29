import { Close, Pin, PinFill, Up, Down } from '../icons.jsx'
import { categoryById } from '../tools/registry.js'

export default function ToolCard({
  tool,
  isPinned,
  showCategory = false,
  onOpen,
  onTogglePin,
  onMoveUp,
  onMoveDown,
  canMoveUp = true,
  canMoveDown = true,
  onRemoveRecent,
  index = 0,
}) {
  const { Icon } = tool
  const category = categoryById[tool.category]
  // Cards in the Pinned list carry reorder arrows. The pin button there is
  // icon-only so the category label and all three controls fit on one line.
  const compactPin = !!onMoveUp
  return (
    <article className="tile" data-tool={tool.id} style={{ '--c': tool.color, '--i': Math.min(index, 12) }}>
      <button type="button" className="tile-main" data-tool={tool.id} onClick={() => onOpen(tool.id)} aria-label={`Open ${tool.name}`}>
        <span className="tile-icon" aria-hidden="true"><Icon size={22} /></span>
        <span className="tile-text">
          <span className="tile-name">{tool.name}</span>
          <span className="tile-tag">{tool.tagline}</span>
        </span>
      </button>
      <div className="tile-foot">
        {showCategory && category && <span className="tile-cat">{category.name}</span>}
        <div className="tile-actions">
          {onMoveUp && (
            <button
              type="button"
              className="move-btn"
              data-dir="up"
              disabled={!canMoveUp}
              aria-label={`Move ${tool.name} up`}
              title="Move up"
              onClick={() => onMoveUp(tool.id)}
            >
              <Up size={14} />
            </button>
          )}
          {onMoveDown && (
            <button
              type="button"
              className="move-btn"
              data-dir="down"
              disabled={!canMoveDown}
              aria-label={`Move ${tool.name} down`}
              title="Move down"
              onClick={() => onMoveDown(tool.id)}
            >
              <Down size={14} />
            </button>
          )}
          {onRemoveRecent && (
            <button
              type="button"
              className="remove-btn"
              aria-label={`Remove ${tool.name} from recently used`}
              title="Remove from recently used"
              onClick={(e) => {
                if (e.detail > 1) return
                onRemoveRecent(tool.id)
              }}
            >
              <Close size={14} />
            </button>
          )}
          <button
            type="button"
            className={`pin-btn ${isPinned ? 'on' : ''} ${compactPin ? 'icon-only' : ''}`}
            aria-pressed={!!isPinned}
            aria-label={isPinned ? `Pinned: unpin ${tool.name} from the top` : `Pin ${tool.name} to the top`}
            title={isPinned ? 'Unpin from the top' : 'Pin to the top'}
            onClick={(e) => {
              if (e.detail > 1) return // ignore the second click of a double-click
              onTogglePin(tool.id)
            }}
          >
            {isPinned ? <PinFill size={14} /> : <Pin size={14} />}
            {!compactPin && <span>{isPinned ? 'Pinned' : 'Pin'}</span>}
          </button>
        </div>
      </div>
    </article>
  )
}
