import { useEffect, useRef, useState } from 'react'
import { formatStopwatch } from '../../lib/format.js'

export default function StopwatchTool() {
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [laps, setLaps] = useState([]) // newest first: { n, lapMs, totalMs }

  const startRef = useRef(0) // performance.now() when the current run began
  const accRef = useRef(0) // elapsed time before the current run
  const rafRef = useRef(null)

  useEffect(() => {
    if (!running) return
    let alive = true
    const loop = () => {
      if (!alive) return
      setElapsed(accRef.current + (performance.now() - startRef.current))
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => {
      alive = false
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [running])

  const now = () => accRef.current + (performance.now() - startRef.current)

  const toggle = () => {
    if (running) {
      accRef.current = now()
      setElapsed(accRef.current)
      setRunning(false)
    } else {
      startRef.current = performance.now()
      setRunning(true)
    }
  }

  const reset = () => {
    accRef.current = 0
    startRef.current = 0
    setElapsed(0)
    setRunning(false)
    setLaps([])
  }

  const lap = () => {
    if (!running) return
    const total = now()
    const prev = laps.length ? laps[0].totalMs : 0
    setLaps((list) => [{ n: list.length + 1, lapMs: total - prev, totalMs: total }, ...list])
  }

  const fastest = laps.length >= 2 ? Math.min(...laps.map((l) => l.lapMs)) : null
  const slowest = laps.length >= 2 ? Math.max(...laps.map((l) => l.lapMs)) : null
  const showTags = fastest !== null && fastest !== slowest

  return (
    <div className="stack">
      <div className="card stopwatch-card">
        <span className="timer-kicker">Stopwatch</span>
        <span className="stopwatch-time tabular" role="timer" aria-live="off">{formatStopwatch(elapsed)}</span>
        <div className="timer-controls">
          <button type="button" className="btn ghost lg" onClick={lap} disabled={!running}>Lap</button>
          <button type="button" className={`btn lg grow ${running ? 'danger' : 'primary'}`} onClick={toggle}>
            {running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}
          </button>
          <button type="button" className="btn ghost lg" onClick={reset} disabled={elapsed === 0 && laps.length === 0 && !running}>
            Reset
          </button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="card laps-card">
          <div className="laps-head">
            <span className="section-label">Laps</span>
            <span className="section-label">{laps.length}</span>
          </div>
          <div className="laps-list" aria-live="polite">
            {laps.map((l) => (
              <div className="lap-row" key={l.n}>
                <span className="lap-n">Lap {l.n}</span>
                <span className="lap-time tabular">
                  {formatStopwatch(l.lapMs)}
                  {showTags && l.lapMs === fastest && <span className="lap-tag fast">Fastest</span>}
                  {showTags && l.lapMs === slowest && <span className="lap-tag slow">Slowest</span>}
                </span>
                <span className="lap-total tabular">{formatStopwatch(l.totalMs)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="footnote">Elapsed time is measured against the system clock, so it stays accurate even when the display skips frames.</p>
    </div>
  )
}
