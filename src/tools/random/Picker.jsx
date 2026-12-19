import { useEffect, useMemo, useRef, useState } from 'react'
import { pickChoice, randInt } from '../../lib/random.js'

const SAMPLE = 'Pizza\nSushi\nTacos\nPasta'

export default function PickerTool() {
  const [text, setText] = useState(SAMPLE)
  const [winner, setWinner] = useState(null) // { label, index }
  const [activeIdx, setActiveIdx] = useState(-1)
  const [picking, setPicking] = useState(false)
  const spinRef = useRef(null)
  const endRef = useRef(null)

  useEffect(
    () => () => {
      clearInterval(spinRef.current)
      clearTimeout(endRef.current)
    },
    []
  )

  const choices = useMemo(
    () => text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
    [text]
  )

  const onText = (value) => {
    if (picking) return
    setText(value)
    setWinner(null)
    setActiveIdx(-1)
  }

  const pick = () => {
    if (picking || choices.length < 2) return
    clearInterval(spinRef.current)
    clearTimeout(endRef.current)
    const finalIdx = randInt(0, choices.length - 1)
    const finalLabel = pickChoice(choices, finalIdx)
    setWinner(null)
    setPicking(true)
    setActiveIdx(finalIdx)
    spinRef.current = setInterval(() => {
      setActiveIdx(randInt(0, choices.length - 1))
    }, 75)
    endRef.current = setTimeout(() => {
      clearInterval(spinRef.current)
      clearTimeout(endRef.current)
      setActiveIdx(finalIdx)
      setWinner({ label: finalLabel, index: finalIdx })
      setPicking(false)
    }, 900)
  }

  return (
    <div className="stack">
      <div className="card picker-stage">
        {winner ? (
          <>
            <span className="section-label">The winner is</span>
            <span key={winner.index + winner.label} className="picker-winner">{winner.label}</span>
          </>
        ) : (
          <span className="stage-empty-title">{picking ? 'Choosing…' : 'Who or what will it be?'}</span>
        )}
        <p className="sr-only" aria-live="polite">{winner ? `Winner: ${winner.label}` : ''}</p>
      </div>

      <div className="card options-card">
        <label className="field">
          <span className="field-label">Choices · one per line</span>
          <textarea
            className="input framed"
            rows={6}
            value={text}
            disabled={picking}
            spellCheck={false}
            placeholder={'Option one\nOption two\nOption three'}
            onChange={(e) => onText(e.target.value)}
          />
        </label>

        {choices.length > 0 && (
          <div className="picker-chips" aria-label="Choices">
            {choices.map((c, i) => (
              <span
                key={`${i}-${c}`}
                className={`picker-chip ${picking && activeIdx === i ? 'is-active' : ''} ${winner && winner.index === i ? 'is-winner' : ''}`}
              >
                {c}
              </span>
            ))}
          </div>
        )}

        {choices.length < 2 && (
          <span className="footnote">Add at least two choices, one per line, to pick a winner.</span>
        )}

        <button type="button" className="btn primary lg full" onClick={pick} disabled={picking || choices.length < 2}>
          {picking ? 'Choosing…' : winner ? 'Pick again' : 'Pick a choice'}
        </button>
      </div>
    </div>
  )
}
