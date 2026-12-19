import { useEffect, useState } from 'react'
import { useCountdown } from '../../lib/useCountdown.js'
import { unlockAudio, playChime, desktopNotify } from '../../lib/feedback.js'
import { formatClock } from '../../lib/format.js'
import { Ring } from '../../components/ui.jsx'
import { Check } from '../../icons.jsx'

const PRESETS = [
  { label: '1 min', h: 0, m: 1, s: 0 },
  { label: '5 min', h: 0, m: 5, s: 0 },
  { label: '10 min', h: 0, m: 10, s: 0 },
  { label: '25 min', h: 0, m: 25, s: 0 },
]

const sanitize = (raw, max) => {
  const digits = String(raw).replace(/\D/g, '').slice(0, 2)
  if (digits === '') return ''
  return String(Math.min(max, Number(digits)))
}

const toMs = (h, m, s) => ((Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0)) * 1000

export default function CountdownTool() {
  const [h, setH] = useState('0')
  const [m, setM] = useState('5')
  const [s, setS] = useState('0')
  const [notice, setNotice] = useState(false)
  const [notifPerm, setNotifPerm] = useState(() =>
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  )

  const totalMs = toMs(h, m, s)

  const timer = useCountdown(() => {
    playChime()
    setNotice(true)
    desktopNotify("Time's up!", 'Your countdown has finished.')
  })
  const { status, remaining, start, pause, resume, stop } = timer

  // Keep the displayed time in sync with the inputs while the timer rests.
  useEffect(() => {
    if (status === 'idle' || status === 'finished') stop(totalMs, 'idle')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalMs])

  const editable = status === 'idle' || status === 'finished'

  const applyDuration = (nh, nm, ns) => {
    if (!editable) return
    setH(nh)
    setM(nm)
    setS(ns)
    stop(toMs(nh, nm, ns), 'idle')
    setNotice(false)
  }

  const onPrimary = () => {
    unlockAudio()
    if (status === 'running') {
      pause()
      return
    }
    if (status === 'paused') {
      resume()
      return
    }
    setNotice(false)
    start(totalMs)
  }

  const onReset = () => {
    stop(totalMs, 'idle')
    setNotice(false)
  }

  const askNotify = async () => {
    try {
      const p = await Notification.requestPermission()
      setNotifPerm(p)
    } catch {
      setNotifPerm('denied')
    }
  }

  const progress = totalMs > 0 ? remaining / totalMs : 0
  const primaryLabel = status === 'running' ? 'Pause' : status === 'paused' ? 'Resume' : status === 'finished' ? 'Start again' : 'Start'
  const statusText =
    status === 'running' ? 'Counting down' : status === 'paused' ? 'Paused' : status === 'finished' ? "Time's up" : 'Ready'
  const atRest = status === 'idle' && remaining === totalMs

  return (
    <div className="stack">
      {notice && (
        <div className="notice success" role="alert">
          <span className="notice-icon"><Check size={18} /></span>
          <div className="notice-text">
            <strong>Time&apos;s up!</strong>
            <span>Your countdown has finished.</span>
          </div>
          <button type="button" className="btn ghost sm" onClick={() => setNotice(false)}>Dismiss</button>
        </div>
      )}

      <div className={`card timer-card ${status}`}>
        <Ring progress={progress} label={`${formatClock(remaining)} remaining`}>
          <span className="timer-kicker">Countdown</span>
          <span className="timer-time tabular" role="timer" aria-live="off">{formatClock(remaining)}</span>
          <span className="timer-status">{statusText}</span>
        </Ring>

        <div className="timer-controls">
          <button type="button" className="btn ghost lg" onClick={onReset} disabled={atRest && !notice}>
            Reset
          </button>
          <button type="button" className="btn primary lg grow" onClick={onPrimary} disabled={editable && totalMs <= 0}>
            {primaryLabel}
          </button>
        </div>

        {!editable && totalMs <= 0 && (
          <p className="footnote center">Set a duration above zero to start.</p>
        )}
        {notifPerm === 'default' && (
          <button type="button" className="link-btn center" onClick={askNotify}>
            Enable desktop alerts
          </button>
        )}
      </div>

      <div className="card options-card">
        <span className="section-label">Duration</span>
        <div className="time-inputs">
          <label className="field">
            <span className="field-label">Hours</span>
            <input className="input framed mono-input center" type="text" inputMode="numeric" value={h} disabled={!editable}
              aria-label="Hours" onChange={(e) => applyDuration(sanitize(e.target.value, 99), m, s)} />
          </label>
          <label className="field">
            <span className="field-label">Minutes</span>
            <input className="input framed mono-input center" type="text" inputMode="numeric" value={m} disabled={!editable}
              aria-label="Minutes" onChange={(e) => applyDuration(h, sanitize(e.target.value, 59), s)} />
          </label>
          <label className="field">
            <span className="field-label">Seconds</span>
            <input className="input framed mono-input center" type="text" inputMode="numeric" value={s} disabled={!editable}
              aria-label="Seconds" onChange={(e) => applyDuration(h, m, sanitize(e.target.value, 59))} />
          </label>
        </div>
        <div className="chip-select-row" role="group" aria-label="Preset durations">
          {PRESETS.map((p) => {
            const active = Number(h) === p.h && Number(m) === p.m && Number(s) === p.s
            return (
              <button key={p.label} type="button" className={`chip-select ${active ? 'on' : ''}`} disabled={!editable}
                aria-pressed={active} onClick={() => applyDuration(String(p.h), String(p.m), String(p.s))}>
                {p.label}
              </button>
            )
          })}
        </div>
        {!editable && <p className="footnote">Pause or reset the timer to change the duration.</p>}
      </div>
    </div>
  )
}
