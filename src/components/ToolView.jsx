import { useEffect, useRef } from 'react'
import { Back, Pin, PinFill } from '../icons.jsx'

export default function ToolView({ tool, category, isPinned, onTogglePin, onBack, backLabel = 'All tools', related = [], onOpen, children }) {
  const { Icon } = tool
  const titleRef = useRef(null)
  // Move keyboard focus into the tool, so the next Tab reaches its controls.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [])
  return (
    <section className="tool-view" style={{ '--c': tool.color }} key={tool.id}>
      <div className="tool-bar">
        <button type="button" className="back" onClick={onBack}>
          <Back size={17} />
          <span>{backLabel}</span>
        </button>
        <button
          type="button"
          className={`pin-btn lg ${isPinned ? 'on' : ''}`}
          aria-pressed={!!isPinned}
          aria-label={isPinned ? `Pinned: unpin ${tool.name} from the top` : `Pin to top: ${tool.name}`}
          title={isPinned ? 'Unpin from the top of the home screen' : 'Pin to the top of the home screen'}
          onClick={(e) => {
            if (e.detail > 1) return // ignore the second click of a double-click
            onTogglePin()
          }}
        >
          {isPinned ? <PinFill size={15} /> : <Pin size={15} />}
          <span>{isPinned ? 'Pinned' : 'Pin to top'}</span>
        </button>
      </div>

      <header className="tool-head">
        <span className="tool-icon" aria-hidden="true"><Icon size={28} /></span>
        <div className="tool-head-text">
          <span className="tool-cat">{category.name}</span>
          <h1 className="tool-title" ref={titleRef} tabIndex={-1}>{tool.name}</h1>
          <p className="tool-tag">{tool.tagline}</p>
        </div>
      </header>

      <div className="tool-body">{children}</div>

      {related.length > 0 && (
        <aside className="related" aria-labelledby="related-title">
          <h2 className="related-title" id="related-title">More in {category.name}</h2>
          <div className="related-list">
            {related.map((t) => (
              <button
                key={t.id}
                type="button"
                className="related-item"
                style={{ '--c': t.color }}
                onClick={() => onOpen(t.id)}
              >
                <span className="related-icon" aria-hidden="true"><t.Icon size={16} /></span>
                <span>{t.name}</span>
              </button>
            ))}
          </div>
        </aside>
      )}
    </section>
  )
}
