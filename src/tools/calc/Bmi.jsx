import { useState } from 'react'
import { Segmented } from '../../components/ui.jsx'
import { parseAmount, bmiInfo, formatNumber, CM_PER_INCH, KG_PER_POUND } from '../../lib/everyday.js'

const UNITS = [
  { value: 'metric', label: 'Metric' },
  { value: 'imperial', label: 'Imperial' },
]

const round1 = (n) => Math.round(n * 10) / 10
const lbFromKg = (kg) => round1(kg / KG_PER_POUND)

export default function BmiTool() {
  const [unit, setUnit] = useState('metric')
  const [cm, setCm] = useState('170')
  const [kg, setKg] = useState('70')
  const [ft, setFt] = useState('5')
  const [inch, setInch] = useState('6.9')
  const [lb, setLb] = useState('154.3')

  const switchUnit = (next) => {
    if (next === unit) return
    if (next === 'imperial') {
      const c = parseAmount(cm)
      const k = parseAmount(kg)
      if (c > 0) {
        const total = c / CM_PER_INCH
        let f = Math.floor(total / 12)
        let i = round1(total - f * 12)
        if (i >= 12) { f += 1; i = 0 }
        setFt(String(f))
        setInch(String(i))
      }
      if (k > 0) setLb(String(lbFromKg(k)))
    } else {
      const f = parseAmount(ft)
      const i = inch.trim() === '' ? 0 : parseAmount(inch)
      const p = parseAmount(lb)
      if (f > 0 || (f === 0 && i > 0)) {
        if (!Number.isNaN(i)) {
          const c = (f * 12 + i) * CM_PER_INCH
          if (c > 0) setCm(String(round1(c)))
        }
      }
      if (p > 0) setKg(String(round1(p * KG_PER_POUND)))
    }
    setUnit(next)
  }

  let error = ''
  let prompt = ''
  let info = null
  if (unit === 'metric') {
    const c = parseAmount(cm)
    const k = parseAmount(kg)
    if (c === null || k === null) prompt = 'Enter your height and weight to see your BMI.'
    else if (Number.isNaN(c) || Number.isNaN(k) || c <= 0 || k <= 0) error = 'Enter a height and weight above zero.'
    else if (c < 50 || c > 300 || k < 2 || k > 600) error = 'Check the values: height should be 50–300 cm and weight 2–600 kg.'
    else info = bmiInfo({ cm: c, kg: k })
  } else {
    const f = parseAmount(ft)
    const i = inch.trim() === '' ? 0 : parseAmount(inch)
    const p = parseAmount(lb)
    if (f === null || p === null) prompt = 'Enter your height and weight to see your BMI.'
    else if (Number.isNaN(f) || Number.isNaN(i) || Number.isNaN(p) || f < 0 || f > 9 || i < 0 || i >= 12 || p <= 0 || (f === 0 && i === 0)) {
      error = 'Enter a height in feet and inches (inches 0–11) and a weight above zero.'
    } else {
      const c = (f * 12 + i) * CM_PER_INCH
      const k = p * KG_PER_POUND
      if (c < 50 || c > 300 || k < 2 || k > 600) error = 'Check the height and weight values.'
      else info = bmiInfo({ cm: c, kg: k })
    }
  }

  const imperial = unit === 'imperial'
  const unitLabel = imperial ? 'lb' : 'kg'
  const healthy = info
    ? imperial
      ? `${formatNumber(info.healthyMin / KG_PER_POUND, 1)}–${formatNumber(info.healthyMax / KG_PER_POUND, 1)} lb`
      : `${formatNumber(info.healthyMin, 1)}–${formatNumber(info.healthyMax, 1)} kg`
    : ''

  return (
    <div className="stack">
      <Segmented options={UNITS} value={unit} onChange={switchUnit} />

      <div className="card options-card">
        <div className="pct-inputs">
          {unit === 'metric' ? (
            <>
              <label className="field">
                <span className="field-label">Height</span>
                <div className="input-affix">
                  <input className="input framed mono-input" type="text" inputMode="decimal" autoComplete="off"
                    value={cm} placeholder="170" aria-label="Height in centimeters" onChange={(e) => setCm(e.target.value)} />
                  <span className="affix">cm</span>
                </div>
              </label>
              <label className="field">
                <span className="field-label">Weight</span>
                <div className="input-affix">
                  <input className="input framed mono-input" type="text" inputMode="decimal" autoComplete="off"
                    value={kg} placeholder="70" aria-label="Weight in kilograms" onChange={(e) => setKg(e.target.value)} />
                  <span className="affix">kg</span>
                </div>
              </label>
            </>
          ) : (
            <>
              <div className="field">
                <span className="field-label">Height</span>
                <div className="term-row">
                  <input className="input framed mono-input center" type="text" inputMode="numeric" autoComplete="off"
                    value={ft} placeholder="5" aria-label="Height feet" onChange={(e) => setFt(e.target.value)} />
                  <span className="term-unit">ft</span>
                  <input className="input framed mono-input center" type="text" inputMode="decimal" autoComplete="off"
                    value={inch} placeholder="7" aria-label="Height inches" onChange={(e) => setInch(e.target.value)} />
                  <span className="term-unit">in</span>
                </div>
              </div>
              <label className="field">
                <span className="field-label">Weight</span>
                <div className="input-affix">
                  <input className="input framed mono-input" type="text" inputMode="decimal" autoComplete="off"
                    value={lb} placeholder="154" aria-label="Weight in pounds" onChange={(e) => setLb(e.target.value)} />
                  <span className="affix">lb</span>
                </div>
              </label>
            </>
          )}
        </div>
        <p className="footnote">Height and weight switch between metric and imperial when you change the units.</p>
      </div>

      {error ? (
        <div className="card output-card error"><span className="error-text">{error}</span></div>
      ) : prompt ? (
        <div className="card output-card"><span className="placeholder">{prompt}</span></div>
      ) : (
        <div className="card answer-card" aria-live="polite">
          <span className="section-label">Body mass index (BMI)</span>
          <span className="answer-value tabular">{info.bmi.toFixed(1)}</span>
          <span className={`bmi-band bmi-band-${info.band.id}`}>{info.band.label} <span className="bmi-range">· {info.band.range}</span></span>
          <div className="bmi-scale" aria-hidden="true">
            <div className="bmi-track">
              <span className="seg under" style={{ flex: '6.5' }} />
              <span className="seg normal" style={{ flex: '6.5' }} />
              <span className="seg over" style={{ flex: '5' }} />
              <span className="seg obese" style={{ flex: '10' }} />
              <span className="bmi-marker" style={{ left: `${Math.min(100, Math.max(0, ((info.bmi - 12) / 28) * 100))}%` }} />
            </div>
            <div className="bmi-ticks">
              <span style={{ left: '0%' }}>12</span>
              <span style={{ left: '23.2%' }}>18.5</span>
              <span style={{ left: '46.4%' }}>25</span>
              <span style={{ left: '64.3%' }}>30</span>
              <span style={{ left: '100%' }}>40</span>
            </div>
          </div>
          <span className="answer-note">Healthy weight for your height: <b>{healthy}</b></span>
          <span className="footnote">BMI is a screening number, not a diagnosis. Ask a health professional about your result.</span>
        </div>
      )}
    </div>
  )
}
