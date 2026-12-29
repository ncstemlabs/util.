import { useState } from 'react'
import { CURRENCIES, parseAmount, formatNumber, loanSummary } from '../../lib/everyday.js'
import { useCopy, ResultRow } from '../../components/ui.jsx'

export default function LoanTool() {
  const [amount, setAmount] = useState('250000')
  const [rate, setRate] = useState('8.5')
  const [years, setYears] = useState('20')
  const [extraMonths, setExtraMonths] = useState('0')
  const [currency, setCurrency] = useState('$')
  const [copied, copy] = useCopy()

  const P = parseAmount(amount)
  const R = parseAmount(rate)
  const Y = parseAmount(years)
  const M = extraMonths.trim() === '' ? 0 : parseAmount(extraMonths)

  let error = ''
  let prompt = ''
  let result = null
  if (P === null || R === null || Y === null) {
    prompt = 'Enter the loan amount, interest rate and term.'
  } else if (Number.isNaN(P) || P <= 0) {
    error = 'Enter a loan amount above zero.'
  } else if (Number.isNaN(R) || R < 0 || R > 100) {
    error = 'Enter a yearly interest rate from 0 to 100.'
  } else if (Number.isNaN(Y) || Number.isNaN(M) || !Number.isInteger(Y) || !Number.isInteger(M) || Y < 0 || Y > 50 || M < 0 || M > 11) {
    error = 'Enter the term in whole years (0–50) and months (0–11).'
  } else {
    const months = Y * 12 + M
    if (months < 1) {
      error = 'Enter a loan term of at least one month.'
    } else {
      result = loanSummary({ principal: P, annualRate: R, months })
      if (!result) error = 'Check the loan values.'
    }
  }

  const money = (n) => `${currency}${formatNumber(n)}`
  const principalPct = result ? Math.min(100, Math.max(0, (P / result.total) * 100)) : 0

  return (
    <div className="stack">
      <div className="card options-card">
        <div className="loan-grid">
          <div className="field">
            <label className="field-label" htmlFor="loan-amount">Loan amount</label>
            <div className="money-row">
              <select className="select" aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input id="loan-amount" className="input framed mono-input" type="text" inputMode="decimal" autoComplete="off"
                value={amount} placeholder="250000" onChange={(e) => setAmount(e.target.value)} />
            </div>
          </div>
          <label className="field">
            <span className="field-label">Interest rate (per year)</span>
            <div className="input-affix">
              <input className="input framed mono-input" type="text" inputMode="decimal" autoComplete="off"
                value={rate} placeholder="8.5" aria-label="Yearly interest rate in percent" onChange={(e) => setRate(e.target.value)} />
              <span className="affix">%</span>
            </div>
          </label>
          <div className="field">
            <span className="field-label">Loan term</span>
            <div className="term-row">
              <input className="input framed mono-input center" type="text" inputMode="numeric" autoComplete="off"
                value={years} placeholder="20" aria-label="Loan term years" onChange={(e) => setYears(e.target.value)} />
              <span className="term-unit">years</span>
              <input className="input framed mono-input center" type="text" inputMode="numeric" autoComplete="off"
                value={extraMonths} placeholder="0" aria-label="Loan term months" onChange={(e) => setExtraMonths(e.target.value)} />
              <span className="term-unit">months</span>
            </div>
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
            <span className="section-label">Monthly payment (EMI)</span>
            <span className="answer-value tabular">{money(result.payment)}</span>
            <span className="answer-note">
              for {result.months.toLocaleString()} {result.months === 1 ? 'month' : 'months'} at {formatNumber(R, 2).replace(/\.00$/, '')}% per year
            </span>
            <div className="split-bar" aria-hidden="true">
              <span className="split-principal" style={{ width: `${principalPct}%` }} />
              <span className="split-interest" style={{ width: `${100 - principalPct}%` }} />
            </div>
            <div className="split-legend">
              <span><i className="dot principal" /> Principal {Math.round(principalPct)}%</span>
              <span><i className="dot interest" /> Interest {Math.round(100 - principalPct)}%</span>
            </div>
          </div>

          <div className="card list-card">
            <ResultRow id="interest" label="Total interest" value={money(result.interest)} copy={copy} copied={copied} />
            <ResultRow id="total" label="Total payment" value={money(result.total)} copy={copy} copied={copied} />
            <ResultRow id="principal" label="Loan amount" value={money(P)} copy={copy} copied={copied} />
          </div>

          <p className="footnote">
            EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where r is the monthly interest rate and n is the number of months.
            Fees and taxes are not included.
          </p>
        </>
      )}
    </div>
  )
}
