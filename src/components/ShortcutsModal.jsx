import { useEffect, useRef } from 'react'
import { CATEGORIES } from '../tools/registry.js'
import { isMac } from '../lib/platform.js'
import { Close } from '../icons.jsx'

export default function ShortcutsModal({ open, onClose }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        closeRef.current()
        return
      }
      if (e.key !== 'Tab' || !ref.current) return
      const nodes = [...ref.current.querySelectorAll('button, input, select, textarea, [href], [tabindex]:not([tabindex="-1"])')]
        .filter((el) => !el.disabled && el.offsetParent !== null)
      if (!nodes.length) {
        e.preventDefault()
        return
      }
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      if (previous && typeof previous.focus === 'function') previous.focus()
    }
  }, [open])

  if (!open) return null

  const mod = isMac ? '⌘K' : 'Ctrl K'

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal shortcuts-modal" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title" tabIndex={-1} ref={ref}>
        <div className="modal-head">
          <h2 id="shortcuts-title">Keyboard shortcuts</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close keyboard shortcuts">
            <Close size={18} />
          </button>
        </div>

        <div className="modal-body">
          <section className="set-group">
            <h3>Search</h3>
            <div className="shortcut-row">
              <span className="shortcut-keys"><kbd>{mod}</kbd></span>
              <span className="shortcut-desc">Open search from any page</span>
            </div>
            <div className="shortcut-row">
              <span className="shortcut-keys"><kbd>/</kbd></span>
              <span className="shortcut-desc">Focus the search box on the home page</span>
            </div>
          </section>

          <section className="set-group">
            <h3>Categories</h3>
            {CATEGORIES.map((c, i) => (
              <div className="shortcut-row" key={c.id}>
                <span className="shortcut-keys"><kbd>{i + 1}</kbd></span>
                <span className="shortcut-desc">{c.name}</span>
              </div>
            ))}
            <div className="shortcut-row">
              <span className="shortcut-keys"><kbd>0</kbd></span>
              <span className="shortcut-desc">All tools</span>
            </div>
            <p className="footnote">Number keys work while you browse the tool list. They do not fire while you type in a box or use a tool.</p>
          </section>

          <section className="set-group">
            <h3>Help</h3>
            <div className="shortcut-row">
              <span className="shortcut-keys"><kbd>?</kbd></span>
              <span className="shortcut-desc">Open this shortcut list</span>
            </div>
            <div className="shortcut-row">
              <span className="shortcut-keys"><kbd>Esc</kbd></span>
              <span className="shortcut-desc">Close a dialog or this list</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
