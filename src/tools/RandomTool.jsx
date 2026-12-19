import { useEffect, useState } from 'react'
import { passphrase, password, uuid } from '../lib/random.js'
import { useCopy, CopyButton, Segmented, Toggle, Range, Field } from '../components/ui.jsx'
import { Sparkle } from '../icons.jsx'

function Strength({ value }) {
  let bits = 0
  for (const ch of value) {
    if (/[a-z]/.test(ch)) bits += Math.log2(26)
    else if (/[A-Z]/.test(ch)) bits += Math.log2(26)
    else if (/[0-9]/.test(ch)) bits += Math.log2(10)
    else if (/[^a-z0-9]/i.test(ch)) bits += Math.log2(32)
  }
  const score = value ? Math.min(4, Math.floor(bits / 30)) : 0
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
  return (
    <div className="strength">
      <div className="strength-bars">
        {[0, 1, 2, 3].map((i) => <span key={i} className={i < score ? `on s${score}` : ''} />)}
      </div>
      <span className="footnote">{value ? `${labels[score]} · about ${Math.round(bits)} bits of entropy` : '\u00a0'}</span>
    </div>
  )
}

export default function PasswordTool() {
  const [tab, setTab] = useState('password')
  const [copied, copy] = useCopy()
  const [length, setLength] = useState(20)
  const [opts, setOpts] = useState({ upper: true, lower: true, digits: true, symbols: true })
  const [words, setWords] = useState(4)
  const [sep, setSep] = useState('-')
  const [cap, setCap] = useState(false)
  const [num, setNum] = useState(true)
  const [secret, setSecret] = useState('')
  const [phrase, setPhrase] = useState('')
  const [id, setId] = useState(() => uuid())
  const [upper, setUpper] = useState(false)

  const genPw = () => setSecret(password({ length, ...opts }))
  const genPh = () => setPhrase(passphrase({ words, separator: sep, capitalize: cap, number: num }))

  useEffect(() => {
    setSecret(password({ length, ...opts }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [length, opts.upper, opts.lower, opts.digits, opts.symbols])

  useEffect(() => {
    setPhrase(passphrase({ words, separator: sep, capitalize: cap, number: num }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, sep, cap, num])

  const noSet = tab === 'password' && !opts.upper && !opts.lower && !opts.digits && !opts.symbols
  const shownId = upper ? id.toUpperCase() : id

  return (
    <div className="stack">
      <Segmented value={tab} onChange={setTab} options={[
        { value: 'password', label: 'Password' },
        { value: 'phrase', label: 'Passphrase' },
        { value: 'uuid', label: 'UUID' },
      ]} />

      {tab === 'password' && (
        <>
          <div className="secret-card card">
            <code className="secret">{noSet ? 'Pick at least one character set' : secret}</code>
            <div className="row-gap">
              <button type="button" className="btn ghost sm" onClick={genPw} disabled={noSet}>
                <Sparkle size={16} /><span>Regenerate</span>
              </button>
              <CopyButton value={noSet ? '' : secret} copy={copy} copiedKey={copied} />
            </div>
          </div>
          <Strength value={noSet ? '' : secret} />
          <div className="card options-card">
            <Range label="Length" value={length} min={6} max={64} onChange={setLength} />
            <div className="toggle-grid">
              <Toggle label="Uppercase" checked={opts.upper} onChange={(v) => setOpts({ ...opts, upper: v })} />
              <Toggle label="Lowercase" checked={opts.lower} onChange={(v) => setOpts({ ...opts, lower: v })} />
              <Toggle label="Numbers" checked={opts.digits} onChange={(v) => setOpts({ ...opts, digits: v })} />
              <Toggle label="Symbols" checked={opts.symbols} onChange={(v) => setOpts({ ...opts, symbols: v })} />
            </div>
          </div>
        </>
      )}

      {tab === 'phrase' && (
        <>
          <div className="secret-card card">
            <code className="secret phrase">{phrase}</code>
            <div className="row-gap">
              <button type="button" className="btn ghost sm" onClick={genPh}>
                <Sparkle size={16} /><span>Regenerate</span>
              </button>
              <CopyButton value={phrase} copy={copy} copiedKey={copied} />
            </div>
          </div>
          <Strength value={phrase} />
          <div className="card options-card">
            <Range label="Words" value={words} min={3} max={8} onChange={setWords} />
            <div className="toggle-grid">
              <Toggle label="Capitalize" checked={cap} onChange={setCap} />
              <Toggle label="Add a number" checked={num} onChange={setNum} />
            </div>
            <Field label="Separator">
              <Segmented value={sep} onChange={setSep} options={[
                { value: '-', label: 'Dash −' },
                { value: '_', label: 'Underscore _' },
                { value: ' ', label: 'Space' },
                { value: '.', label: 'Dot .' },
              ]} />
            </Field>
          </div>
        </>
      )}

      {tab === 'uuid' && (
        <>
          <div className="secret-card card">
            <code className="secret mono-uuid">{shownId}</code>
            <div className="row-gap">
              <button type="button" className="btn ghost sm" onClick={() => setId(uuid())}>
                <Sparkle size={16} /><span>New UUID</span>
              </button>
              <CopyButton value={shownId} copy={copy} copiedKey={copied} />
            </div>
          </div>
          <div className="card options-card">
            <Toggle label="Uppercase letters" checked={upper} onChange={setUpper} />
            <p className="footnote">Version 4 · random · 122 bits of entropy.</p>
          </div>
        </>
      )}
    </div>
  )
}
