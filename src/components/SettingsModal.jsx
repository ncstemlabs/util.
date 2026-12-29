import { useEffect, useRef, useState } from 'react'
import { Close } from '../icons.jsx'
import { Segmented, Toggle } from './ui.jsx'

export default function SettingsModal({
  open,
  onClose,
  theme,
  onChangeTheme,
  sound,
  onChangeSound,
  pinsCount,
  pinsAreDefault,
  totalTools,
  onRestorePins,
  recentCount,
  onClearRecent,
  onResetAll,
}) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const [confirmReset, setConfirmReset] = useState(false)

  // This effect runs only when the dialog opens or closes. App state changes
  // while it is open (theme, sound, clears) must not steal focus or reset the
  // two-step reset confirmation.
  useEffect(() => {
    if (!open) return
    setConfirmReset(false)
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
      if (!nodes.length) return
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

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        tabIndex={-1}
        ref={ref}
      >
        <div className="modal-head">
          <h2 id="settings-title">Settings</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
            <Close size={18} />
          </button>
        </div>

        <div className="modal-body">
          <section className="set-group">
            <h3>Appearance</h3>
            <div className="set-row">
              <div className="set-copy">
                <span className="set-label">Theme</span>
                <span className="set-desc">Dark is the default. Your choice stays on this device.</span>
              </div>
              <Segmented
                value={theme}
                onChange={onChangeTheme}
                options={[
                  { value: 'dark', label: 'Dark' },
                  { value: 'light', label: 'Light' },
                ]}
              />
            </div>
          </section>

          <section className="set-group">
            <h3>Preferences</h3>
            <div className="set-col">
              <Toggle label="Timer sound" checked={sound} onChange={onChangeSound} />
              <span className="set-desc">Play a soft chime when a countdown or pomodoro timer ends.</span>
            </div>
          </section>

          <section className="set-group">
            <h3>Data</h3>
            <div className="set-row">
              <div className="set-copy">
                <span className="set-label">Pinned tools</span>
                <span className="set-desc">{pinsCount} of {totalTools} pinned at the top of the home screen</span>
              </div>
              <button
                type="button"
                className="btn ghost sm"
                disabled={pinsAreDefault}
                onClick={() => {
                  onRestorePins()
                  // The button disables itself, so keep focus inside the dialog.
                  ref.current?.focus()
                }}
              >
                Restore defaults
              </button>
            </div>
            <div className="set-row">
              <div className="set-copy">
                <span className="set-label">Recently used</span>
                <span className="set-desc">{recentCount} saved on this device</span>
              </div>
              <button type="button" className="btn ghost sm" onClick={onClearRecent} disabled={recentCount === 0}>
                Clear
              </button>
            </div>
            <div className="set-row">
              <div className="set-copy">
                <span className="set-label">Reset everything</span>
                <span className="set-desc">Clear history and preferences, restore the default pins and the dark theme.</span>
              </div>
              <button
                type="button"
                className={`btn sm ${confirmReset ? 'danger' : 'ghost'}`}
                onClick={() => {
                  if (confirmReset) onResetAll()
                  else setConfirmReset(true)
                }}
              >
                {confirmReset ? 'Confirm reset' : 'Reset'}
              </button>
            </div>
          </section>

          <section className="set-group set-about">
            <h3>About</h3>
            <p className="footnote">
              util. · Phase 1 · Version 1.0. Everything runs locally in your browser. There is no account and nothing is uploaded.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
