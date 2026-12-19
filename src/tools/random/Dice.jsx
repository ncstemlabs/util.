import { useEffect, useRef, useState } from 'react'
import { DICE_SIDES, rollDice, randInt } from '../../lib/random.js'

const MAX_COUNT = 12
const CUSTOM_MAX = 10000

export default function DiceTool() {
  const [choice, setChoice] = useState('6') // '4' | ... | '100' | 'custom'
  const [customSides, setCustomSides] = useState('7')
  const [count, setCount] = useState(2)
  const [faces, setFaces] = useState([])
  const [finalFaces, setFinalFaces] = useState(null)
  const [rolling, setRolling] = useState(false)
  const spinRef = useRef(null)
  const endRef = useRef(null)

  const customNum = Number(customSides)
  const customValid =
    customSides.trim() !== '' && Number.isInteger(customNum) && customNum >= 2 && customNum <= CUSTOM_MAX
  const sides = choice === 'custom' ? (customValid ? customNum : null) : Number(choice)

  const clearTimers = () => {
    if (spinRef.current) clearInterval(spinRef.current)
    if (endRef.current) clearTimeout(endRef.current)
    spinRef.current = null
    endRef.current = null
  }

  useEffect(() => clearTimers, [])

  // A change of dice settings clears the previous result.
  useEffect(() => {
    setFaces([])
    setFinalFaces(null)
  }, [choice, customSides, count])

  const roll = () => {
    if (rolling || !sides) return
    clearTimers()
    const final = rollDice(sides, count)
    setFinalFaces(null)
    setRolling(true)
    setFaces(Array.from({ length: count }, () => randInt(1, sides)))
    spinRef.current = setInterval(() => {
      setFaces(Array.from({ length: count }, () => randInt(1, sides)))
    }, 75)
    endRef.current = setTimeout(() => {
      clearTimers()
      setFaces(final)
      setFinalFaces(final)
      setRolling(false)
    }, 700)
  }

  const total = finalFaces ? finalFaces.reduce((a, b) => a + b, 0) : null

  return (
    <div className="stack">
      <div className={`card dice-stage ${rolling ? 'is-rolling' : ''}`}>
        {faces.length === 0 ? (
          <div className="stage-empty">
            <span className="stage-empty-title">Ready to roll</span>
            <span>Pick your dice below, then press Roll.</span>
          </div>
        ) : (
          <>
            <div className="dice-row">
              {faces.map((f, i) => (
                <div
                  key={i}
                  className={`die ${rolling ? 'spinning' : 'settled'}`}
                  style={{ '--i': i }}
                >
                  {f}
                </div>
              ))}
            </div>
            <div className="dice-total">
              <span className="dice-total-label">
                {rolling ? 'Rolling…' : finalFaces.length === 1 ? 'Result' : 'Total'}
              </span>
              <span className="dice-total-value tabular">{rolling ? '…' : total}</span>
            </div>
            {!rolling && finalFaces.length > 1 && (
              <div className="dice-break tabular">{finalFaces.join(' + ')} = {total}</div>
            )}
          </>
        )}
        <p className="sr-only" aria-live="polite">
          {finalFaces ? `Rolled ${finalFaces.length} ${'d' + sides} dice: ${finalFaces.join(', ')}. Total ${total}.` : ''}
        </p>
      </div>

      <div className="card options-card">
        <div className="field">
          <span className="field-label">Dice type</span>
          <div className="chip-select-row" role="group" aria-label="Dice type">
            {DICE_SIDES.map((s) => (
              <button
                key={s}
                type="button"
                className={`chip-select ${choice === String(s) ? 'on' : ''}`}
                aria-pressed={choice === String(s)}
                disabled={rolling}
                onClick={() => setChoice(String(s))}
              >
                d{s}
              </button>
            ))}
            <button
              type="button"
              className={`chip-select ${choice === 'custom' ? 'on' : ''}`}
              aria-pressed={choice === 'custom'}
              disabled={rolling}
              onClick={() => setChoice('custom')}
            >
              Custom
            </button>
          </div>
        </div>

        {choice === 'custom' && (
          <label className="field custom-sides">
            <span className="field-label">Number of sides</span>
            <input
              className="input framed mono-input"
              type="number"
              min="2"
              max={CUSTOM_MAX}
              step="1"
              value={customSides}
              disabled={rolling}
              onChange={(e) => setCustomSides(e.target.value)}
              aria-invalid={!customValid}
            />
            {!customValid && (
              <span className="error-text small">Use a whole number from 2 to {CUSTOM_MAX.toLocaleString()}.</span>
            )}
          </label>
        )}

        <div className="stepper-row">
          <div>
            <span className="field-label">How many dice</span>
            <span className="footnote stepper-hint">Between 1 and {MAX_COUNT}</span>
          </div>
          <div className="stepper" role="group" aria-label="Number of dice">
            <button
              type="button"
              className="stepper-btn"
              aria-label="One fewer die"
              disabled={rolling || count <= 1}
              onClick={() => setCount((c) => Math.max(1, c - 1))}
            >
              −
            </button>
            <span className="stepper-value tabular" aria-live="polite">{count}</span>
            <button
              type="button"
              className="stepper-btn"
              aria-label="One more die"
              disabled={rolling || count >= MAX_COUNT}
              onClick={() => setCount((c) => Math.min(MAX_COUNT, c + 1))}
            >
              +
            </button>
          </div>
        </div>

        <button
          type="button"
          className="btn primary lg full"
          onClick={roll}
          disabled={rolling || !sides}
        >
          {rolling ? 'Rolling…' : finalFaces ? `Roll again · ${count}d${sides}` : `Roll ${count}d${sides}`}
        </button>
      </div>
    </div>
  )
}
