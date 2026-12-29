import { useEffect, useMemo, useRef, useState } from 'react'
import { searchTools, toolById } from '../tools/registry.js'
import { Search } from '../icons.jsx'

export default function CommandPalette({ onClose, onOpen, recent, pins }) {
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const listRef = useRef(null)

  // With no query, show Recent first, then Pinned, then every other tool.
  // With a query, show one flat list of matches.
  const { results, groupStart } = useMemo(() => {
    if (q.trim()) return { results: searchTools(q), groupStart: null }
    const used = new Set()
    const groups = []
    const add = (label, tools) => {
      const items = tools.filter((t) => !used.has(t.id))
      if (!items.length) return
      items.forEach((t) => used.add(t.id))
      groups.push({ label, items })
    }
    add('Recent', recent.map((id) => toolById[id]).filter(Boolean))
    add('Pinned', pins.map((id) => toolById[id]).filter(Boolean))
    add('All tools', searchTools(''))
    const start = {}
    for (const g of groups) start[g.items[0].id] = g.label
    return { results: groups.flatMap((g) => g.items), groupStart: start }
  }, [q, recent, pins])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    setIdx(0)
  }, [q])

  useEffect(() => {
    listRef.current?.querySelector('.pal-item.on')?.scrollIntoView({ block: 'nearest' })
  }, [idx])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIdx((i) => Math.min(results.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIdx((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[idx]) onOpen(results[idx].id)
    } else if (e.key === 'Tab') {
      e.preventDefault()
    }
  }

  const highlight = (text) => {
    const needle = q.trim().toLowerCase()
    if (!needle) return text
    const pos = text.toLowerCase().indexOf(needle)
    if (pos < 0) return text
    return (
      <>
        {text.slice(0, pos)}
        <mark>{text.slice(pos, pos + needle.length)}</mark>
        {text.slice(pos + needle.length)}
      </>
    )
  }

  return (
    <div className="pal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pal" role="dialog" aria-modal="true" aria-label="Search tools">
        <div className="pal-input">
          <Search size={19} />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search tools..."
            aria-label="Search tools"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd>esc</kbd>
        </div>

        <div className="pal-list" ref={listRef}>
          {results.length === 0 && <div className="pal-empty">No tools found for “{q}”.</div>}
          {results.map((t, i) => (
            <div key={t.id}>
              {groupStart && groupStart[t.id] && <div className="pal-group">{groupStart[t.id]}</div>}
              <button
                type="button"
                className={`pal-item ${i === idx ? 'on' : ''}`}
                style={{ '--c': t.color }}
                onMouseMove={() => idx !== i && setIdx(i)}
                onClick={() => onOpen(t.id)}
              >
                <span className="pal-icon" aria-hidden="true"><t.Icon size={19} /></span>
                <span className="pal-text">
                  <span className="pal-name">{highlight(t.name)}</span>
                  <span className="pal-tag">{t.tagline}</span>
                </span>
                <kbd className="pal-return">↵</kbd>
              </button>
            </div>
          ))}
        </div>

        <div className="pal-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>esc</kbd> Close</span>
        </div>
      </div>
    </div>
  )
}
