import { useEffect, useState } from 'react'
import { usePersistentState } from '../../lib/storage.js'
import { useCountdown } from '../../lib/useCountdown.js'
import { unlockAudio, playChime, desktopNotify } from '../../lib/feedback.js'
import { formatClock } from '../../lib/format.js'
import { Ring, Segmented } from '../../components/ui.jsx'
import { Check } from '../../icons.jsx'

const DEFAULTS = { focus: 25, short: 5, long: 15 }
const CYCLE_LENGTH = 4

const MODE_INFO = {
  focus: { label: 'Focus', color: '#ff5a4f' },
  short: { label: 'Short break', color: '#32d15a' },
  long: { label: 'Long break', color: '#3f9bff' },
}

const MODE_OPTIONS = [
  { value: 'focus', label: 'Focus' },
  { value: 'short', label: 'Short break' },
  { value: 'long', label: 'Long break' },
]

const clampMinutes = (raw, fallback) => {
  const n = Math.round(Number(raw))
  if (!Number.isFinite(n)) return fallback
  return Math.min(180, Math.max(1, n))
}

const sanitizeDurations = (raw) => {
  const d = raw && typeof raw === 'object' ? raw : {}
  return {
    focus: clampMinutes(d.focus, DEFAULTS.focus),
    short: clampMinutes(d.short, DEFAULTS.short),
    long: clampMinutes(d.long, DEFAULTS.long),
  }
}

export default function PomodoroTool() {
  const [stored, setStored] = usePersistentState('pomodoro-durations', DEFAULTS)
  const durations = sanitizeDurations(stored)
  const [mode, setMode] = useState('focus')
  const [cycle, setCycle] = useState(0) // focus sessions finished in the current set of 4
  const [notice, setNotice] = useState(null) // { title, body }

  const totalMs = durations[mode] * 60000

  const timer = useCountdown(() => {
    unlockAudio()
    playChime()
    let next, nextCycle, title, body
    if (mode === 'focus') {
      nextCycle = Math.min(CYCLE_LENGTH, cycle + 1)
      next = nextCycle >= CYCLE_LENGTH ? 'long' : 'short'
      title = 'Focus session complete'
      body = next === 'long' ? 'Great work. You earned a long break.' : 'Nice work. Time for a short break.'
    } else if (mode === 'long') {
      next = 'focus'
      nextCycle = 0
      title = 'Long break is over'
      body = 'A fresh cycle starts now. Ready to focus?'
    } else {
      next = 'focus'
      nextCycle = cycle
      title = 'Short break is over'
      body = 'Ready for the next focus session?'
    }
    desktopNotify(title, body)
    setCycle(nextCycle)
    setMode(next)
    timer.stop(durations[next] * 60000, 'idle')
    setNotice({ title, body })
  })
  const { status, remaining, start, pause, resume, stop } = timer

  // Keep the resting timer aligned with the mode and its configured length.
  useEffect(() => {
    if (status === 'idle') stop(totalMs, 'idle')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalMs, mode])

  const active = status === 'running' || status === 'paused'

  const switchMode = (next) => {
    if (next === mode && status === 'idle') return
    let nextCycle = cycle
    if (next === 'focus' && cycle >= CYCLE_LENGTH) nextCycle = 0
    setCycle(nextCycle)
    setMode(next)
    setNotice(null)
    stop(durations[next] * 60000, 'idle')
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
    setNotice(null)
    start(totalMs)
  }

  const onReset = () => {
    stop(totalMs, 'idle')
    setNotice(null)
  }

  const onSkip = () => {
    let next, nextCycle
    if (mode === 'focus') {
      next = 'short'
      nextCycle = cycle
    } else if (mode === 'short') {
      next = 'focus'
      nextCycle = cycle
    } else {
      next = 'focus'
      nextCycle = 0
    }
    setCycle(nextCycle)
    setMode(next)
    setNotice(null)
    stop(durations[next] * 60000, 'idle')
  }

  const onDuration = (key, raw) => {
    const n = Math.round(Number(raw))
    if (!Number.isFinite(n)) return
    const value = Math.min(180, Math.max(1, n))
    if (value === durations[key]) return
    const nextDur = { ...durations, [key]: value }
    setStored(nextDur)
    if (key === mode) {
      stop(value * 60000, 'idle')
      setNotice(null)
    }
  }

  const progress = totalMs > 0 ? remaining / totalMs : 0
  const info = MODE_INFO[mode]
  const primaryLabel = status === 'running' ? 'Pause' : status === 'paused' ? 'Resume' : 'Start'
  const statusText = status === 'running' ? 'In progress' : status === 'paused' ? 'Paused' : 'Ready'

  return (
    <div className="stack">
      {notice && (
        <div className="notice success" role="alert">
          <span className="notice-icon"><Check size={18} /></span>
          <div className="notice-text">
            <strong>{notice.title}</strong>
            <span>{notice.body}</span>
          </div>
          <button
            type="button"
            className="btn primary sm"
            onClick={() => {
              setNotice(null)
              unlockAudio()
              start(durations[mode] * 60000)
            }}
          >
            Start {info.label.toLowerCase()}
          </button>
        </div>
      )}

      <Segmented options={MODE_OPTIONS} value={mode} onChange={switchMode} />

      <div className={`card timer-card pomodoro ${mode}`} style={{ '--c': info.color }}>
        <Ring progress={progress} label={`${info.label}: ${formatClock(remaining)} remaining`}>
          <span className="timer-kicker mode-kicker"><i className="mode-dot" />{info.label}</span>
          <span className="timer-time tabular" role="timer" aria-live="off">{formatClock(remaining)}</span>
          <span className="timer-status">{statusText}</span>
        </Ring>

        <div className="cycle-row" aria-label={`${cycle} of ${CYCLE_LENGTH} focus sessions completed in this cycle`}>
          {Array.from({ length: CYCLE_LENGTH }, (_, i) => (
            <span key={i} className={`cycle-dot ${i < cycle ? 'on' : ''}`} />
          ))}
          <span className="footnote">{cycle} / {CYCLE_LENGTH} focus sessions</span>
        </div>

        <div className="timer-controls">
          <button type="button" className="btn ghost lg" onClick={onReset} disabled={status === 'idle' && !notice}>Reset</button>
          <button type="button" className="btn primary lg grow" onClick={onPrimary}>{primaryLabel}</button>
          <button type="button" className="btn ghost lg" onClick={onSkip}>Skip</button>
        </div>
      </div>

      <div className="card options-card">
        <span className="section-label">Durations · minutes</span>
        <div className="time-inputs">
          {['focus', 'short', 'long'].map((key) => (
            <label className="field" key={key}>
              <span className="field-label">{key === 'focus' ? 'Focus' : key === 'short' ? 'Short break' : 'Long break'}</span>
              <input
                className="input framed mono-input center"
                type="number"
                min="1"
                max="180"
                step="1"
                value={durations[key]}
                disabled={active}
                aria-label={`${MODE_INFO[key].label} minutes`}
                onChange={(e) => onDuration(key, e.target.value)}
              />
            </label>
          ))}
        </div>
        <p className="footnote">
          {active ? 'Pause or reset to change durations. ' : ''}
          After {CYCLE_LENGTH} focus sessions you earn a long break.
        </p>
      </div>
    </div>
  )
}
