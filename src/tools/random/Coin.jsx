import { useEffect, useRef, useState } from 'react'
import { flipCoin } from '../../lib/random.js'
import { Coin } from '../../icons.jsx'

const FLIP_MS = 1150

export default function CoinTool() {
  const [rotation, setRotation] = useState(0)
  const [flipping, setFlipping] = useState(false)
  const [result, setResult] = useState(null) // 'heads' | 'tails' | null
  const [tally, setTally] = useState({ heads: 0, tails: 0 })
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const flip = () => {
    if (flipping) return
    const outcome = flipCoin()
    setResult(null)
    setFlipping(true)
    setRotation((r) => {
      // Move forward to the next full turn, add five spins, then land on the side
      // that matches the outcome: 0deg shows Heads, 180deg shows Tails.
      const turns = Math.ceil((r + 1) / 360) + 5
      return turns * 360 + (outcome === 'tails' ? 180 : 0)
    })
    timerRef.current = setTimeout(() => {
      setFlipping(false)
      setResult(outcome)
      setTally((t) => ({ ...t, [outcome]: t[outcome] + 1 }))
    }, FLIP_MS)
  }

  const flips = tally.heads + tally.tails

  return (
    <div className="stack">
      <div className="card coin-stage">
        <div className="coin-scene" aria-hidden="true">
          <div className="coin" style={{ transform: `rotateY(${rotation}deg)` }}>
            <div className="coin-face coin-front">
              <Coin size={38} />
              <span>Heads</span>
            </div>
            <div className="coin-face coin-back">
              <Coin size={38} />
              <span>Tails</span>
            </div>
          </div>
        </div>

        <div className="coin-result" aria-live="polite">
          {flipping ? (
            <span className="coin-wait">Flipping…</span>
          ) : result ? (
            <>
              <span className="coin-result-label">It&apos;s</span>
              <span key={flips} className={`coin-result-value ${result}`}>
                {result === 'heads' ? 'Heads' : 'Tails'}
              </span>
            </>
          ) : (
            <span className="coin-wait">Ready when you are.</span>
          )}
        </div>

        <button type="button" className="btn primary lg" onClick={flip} disabled={flipping}>
          <Coin size={18} />
          <span>{flipping ? 'Flipping…' : result ? 'Flip again' : 'Flip coin'}</span>
        </button>

        {flips > 0 && (
          <div className="coin-tally">
            <span className="tabular">Heads {tally.heads}</span>
            <span className="coin-tally-dot">·</span>
            <span className="tabular">Tails {tally.tails}</span>
            <span className="coin-tally-dot">·</span>
            <span className="tabular">{flips} {flips === 1 ? 'flip' : 'flips'}</span>
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                if (flipping) return
                setTally({ heads: 0, tails: 0 })
              }}
              disabled={flipping}
            >
              Reset
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
