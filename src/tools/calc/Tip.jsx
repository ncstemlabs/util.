import { useState } from 'react'
import { CURRENCIES, parseAmount, formatNumber, tipSummary } from '../../lib/everyday.js'
import { useCopy, ResultRow } from '../../components/ui.jsx'

const PRESETS = [10, 15, 18, 20, 25]

export default function TipTool() {
  const [bill, setBill] = useState('100')
  const [tipPct, setTipPct] = useState('15')
  const [people, setPeople] = useState(1)
  const [currency, setCurrency] = useState('$')
  const [copied, copy] = useCopy()

  const B = parseAmount(bill)
  const T = parseAmount(tipPct)

  let error = ''
  let prompt = ''
  let tip = null
  if (B === null) prompt = 'Enter the bill amount.'
  else if (T === null) prompt = 'Enter a tip percentage.'
  else if (Number.isNaN(B) || B < 0) error = 'Enter a bill amount of zero or more.'
  else if (Number.isNaN(T) || T < 0 || T > 100) error = 'Enter a tip percentage from 0 to 100.'
  else tip = tipSummary({ bill: B, tipPercent: T, people })

  const money = (n) => `${currency}${formatNumber(n)}`
  const activePreset = T !== null && !Number.isNaN(T) ? PRESETS.find((p) => p === T) : undefined

  return (
    <div className="stack">
      <div className="card options-card">
        <div className="field">
          <label className="field-label" htmlFor="tip-bill">Bill amount</label>
          <div className="money-row">
            <select className="select" aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input id="tip-bill" className="input framed mono-input" type="text" inputMode="decimal" autoComplete="off"
              value={bill} placeholder="100" onChange={(e) => setBill(e.target.value)} />
          </div>
        </div>

        <div className="field">
          <span className="field-label">Tip</span>
          <div className="tip-row">
            <div className="chip-select-row" role="group" aria-label="Tip percentage presets">
              {PRESETS.map((p) => (
                <button key={p} type="button" className={`chip-select ${activePreset === p ? 'on' : ''}`}
                  aria-pressed={activePreset === p} onClick={() => setTipPct(String(p))}>
                  {p}%
                </button>
              ))}
            </div>
            <div className="input-affix tip-custom">
              <input className="input framed mono-input" type="text" inputMode="decimal" autoComplete="off"
                value={tipPct} placeholder="15" aria-label="Custom tip percentage" onChange={(e) => setTipPct(e.target.value)} />
              <span className="affix">%</span>
            </div>
          </div>
        </div>

        <div className="stepper-row">
          <div>
            <span className="field-label">Split between</span>
            <span className="footnote stepper-hint">{people === 1 ? '1 person' : `${people} people`}</span>
          </div>
          <div className="stepper" role="group" aria-label="Number of people">
            <button type="button" className="stepper-btn" onClick={() => setPeople(Math.max(1, people - 1))}
              disabled={people <= 1} aria-label="One fewer person">−</button>
            <span className="stepper-value tabular" aria-live="polite">{people}</span>
            <button type="button" className="stepper-btn" onClick={() => setPeople(Math.min(50, people + 1))}
              disabled={people >= 50} aria-label="One more person">+</button>
          </div>
        </div>
      </div>

      {error ? (
        <div className="card output-card error"><span className="error-text">{error}</span></div>
      ) : prompt ? (
        <div className="card output-card"><span className="placeholder">{prompt}</span></div>
      ) : (
        <>
          <div className="card answer-card" aria-live="polite">
            <span className="section-label">{tip.people === 1 ? 'Total to pay' : 'Each person pays'}</span>
            <span className="answer-value tabular">{money(tip.perPerson)}</span>
            <span className="answer-note">
              {tip.people === 1
                ? `Bill ${money(B)} plus ${formatNumber(T, 2).replace(/\.00$/, '')}% tip`
                : `${money(tip.total)} split ${tip.people} ways`}
            </span>
          </div>
          <div className="card list-card">
            <ResultRow id="tip" label="Tip amount" value={money(tip.tip)} copy={copy} copied={copied} />
            <ResultRow id="total" label="Total" value={money(tip.total)} copy={copy} copied={copied} />
            <ResultRow id="eachTip" label="Tip per person" value={money(tip.tipPerPerson)} copy={copy} copied={copied} />
          </div>
        </>
      )}
    </div>
  )
}
