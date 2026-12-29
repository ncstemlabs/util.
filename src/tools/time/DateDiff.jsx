import { useState } from 'react'
import { useCopy, ResultRow, Toggle } from '../../components/ui.jsx'
import { Swap } from '../../icons.jsx'
import { dateDiff, todayIso, isoPlusDays, formatDateLong } from '../../lib/everyday.js'

const plural = (n, one, many) => `${n.toLocaleString()} ${n === 1 ? one : many}`

export default function DateDiffTool() {
  const [start, setStart] = useState(() => todayIso())
  const [end, setEnd] = useState(() => isoPlusDays(todayIso(), 30))
  const [includeEnd, setIncludeEnd] = useState(false)
  const [copied, copy] = useCopy()

  const empty = !start || !end
  const res = empty ? null : dateDiff(start, end, includeEnd)

  const swap = () => {
    setStart(end)
    setEnd(start)
  }
  const earlier = res && res.swapped ? end : start
  const later = res && res.swapped ? start : end

  return (
    <div className="stack">
      <div className="card options-card">
        <div className="date-range">
          <label className="field">
            <span className="field-label">Start date</span>
            <input className="input framed tabular" type="date" value={start} aria-label="Start date" onChange={(e) => setStart(e.target.value)} />
          </label>
          <button type="button" className="swap-btn date-swap" onClick={swap} disabled={empty} aria-label="Swap dates" title="Swap dates">
            <Swap size={18} />
          </button>
          <label className="field">
            <span className="field-label">End date</span>
            <input className="input framed tabular" type="date" value={end} aria-label="End date" onChange={(e) => setEnd(e.target.value)} />
          </label>
        </div>
        <Toggle label="Include end date (+1 day)" checked={includeEnd} onChange={setIncludeEnd} />
      </div>

      {empty ? (
        <div className="empty">Pick a start date and an end date.</div>
      ) : !res ? (
        <div className="card output-card error"><span className="error-text">Enter two valid dates.</span></div>
      ) : (
        <>
          {res.swapped && (
            <div className="card output-card"><span className="placeholder">The end date is before the start date, so the dates were swapped.</span></div>
          )}
          <div className="card answer-card" aria-live="polite">
            <span className="section-label">Total days</span>
            <span className="answer-value tabular">{res.days.toLocaleString()}</span>
            <span className="answer-note">{formatDateLong(earlier)} to {formatDateLong(later)}</span>
          </div>
          <div className="card list-card">
            <ResultRow id="weeks" label="Weeks and days" mono={false} copy={copy} copied={copied}
              value={`${plural(res.weeks, 'week', 'weeks')}, ${plural(res.extraDays, 'day', 'days')}`} />
            <ResultRow id="months" label="Months and days" mono={false} copy={copy} copied={copied}
              value={`${plural(res.months, 'month', 'months')}, ${plural(res.restDays, 'day', 'days')}`} />
            <ResultRow id="weekdays" label="Weekdays (Mon–Fri)" mono={false} copy={copy} copied={copied}
              value={plural(res.weekdays, 'day', 'days')} />
          </div>
          <p className="footnote">
            Day counts use calendar dates, so daylight saving changes do not add or remove a day.
            “Include end date” adds one day, so both dates count.
          </p>
        </>
      )}
    </div>
  )
}
