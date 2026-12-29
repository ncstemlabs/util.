import { useState } from 'react'
import { ageInfo, todayIso, formatDateLong } from '../../lib/everyday.js'

const plural = (n, one, many) => `${n.toLocaleString()} ${n === 1 ? one : many}`

export default function AgeTool() {
  const [dob, setDob] = useState('')
  const [on, setOn] = useState(() => todayIso())

  const empty = !dob || !on
  const info = empty ? null : ageInfo(dob, on)

  return (
    <div className="stack">
      <div className="card options-card">
        <div className="pct-inputs">
          <label className="field">
            <span className="field-label">Date of birth</span>
            <input className="input framed tabular" type="date" value={dob} max="2200-12-31" aria-label="Date of birth" onChange={(e) => setDob(e.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">Age at date</span>
            <input className="input framed tabular" type="date" value={on} max="2200-12-31" aria-label="Age at date" onChange={(e) => setOn(e.target.value)} />
          </label>
        </div>
        <div className="row-between">
          <p className="footnote">Keep “Age at date” on today for the current age, or pick another date.</p>
          <button type="button" className="btn ghost sm" onClick={() => setOn(todayIso())}>Use today</button>
        </div>
      </div>

      {empty ? (
        <div className="empty">{!dob ? 'Enter a date of birth to see the age.' : 'Pick an age date.'}</div>
      ) : !info ? (
        <div className="card output-card error"><span className="error-text">Enter valid dates.</span></div>
      ) : info.future ? (
        <div className="card output-card error"><span className="error-text">The date of birth is after the age date. Pick an earlier date of birth.</span></div>
      ) : (
        <>
          <div className="card answer-card" aria-live="polite">
            <span className="section-label">Age</span>
            <span className="answer-value age-value tabular">
              {plural(info.years, 'year', 'years')}, {plural(info.months, 'month', 'months')}, {plural(info.days, 'day', 'days')}
            </span>
            <span className="answer-note">
              {info.birthdayToday
                ? 'The birthday is today.'
                : `Next birthday in ${plural(info.untilBirthday, 'day', 'days')} · ${formatDateLong(info.nextBirthdayIso)}`}
            </span>
          </div>
          <div className="stat-grid">
            <div className="stat">
              <span className="stat-value tabular">{info.totalMonths.toLocaleString()}</span>
              <span className="stat-label">Months old</span>
            </div>
            <div className="stat">
              <span className="stat-value tabular">{info.totalWeeks.toLocaleString()}</span>
              <span className="stat-label">Weeks old{info.extraDays ? ` + ${plural(info.extraDays, 'day', 'days')}` : ''}</span>
            </div>
            <div className="stat">
              <span className="stat-value tabular">{info.totalDays.toLocaleString()}</span>
              <span className="stat-label">Days old</span>
            </div>
          </div>
          <p className="footnote">Ages count calendar years, months and days. A February 29 birthday falls on February 28 in common years.</p>
        </>
      )}
    </div>
  )
}
