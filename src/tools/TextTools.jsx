import { useMemo, useState } from 'react'
import { toCases, btoaUtf8, atobUtf8 } from '../lib/logic.js'
import { useCopy, CopyButton, Segmented, ResultRow, ClearButton } from '../components/ui.jsx'

export function CaseTool() {
  const [text, setText] = useState('Hello, util. Tools for everything!')
  const [copied, copy] = useCopy()
  const cases = useMemo(() => toCases(text), [text])
  return (
    <div className="stack">
      <div className="card input-card">
        <div className="card-head">
          <span className="card-title">Input</span>
          <ClearButton onClick={() => setText('')} />
        </div>
        <textarea className="input" rows={4} value={text} placeholder="Type or paste text…" aria-label="Text to convert"
          onChange={(e) => setText(e.target.value)} spellCheck={false} autoFocus />
      </div>
      {!text.trim() ? (
        <div className="empty">Type some text above to see every casing style.</div>
      ) : (
        <div className="card list-card">
          {cases.map((c) => (
            <ResultRow key={c.id} id={c.id} label={c.label} value={c.value} copy={copy} copied={copied} />
          ))}
        </div>
      )}
    </div>
  )
}

export function Base64Tool() {
  const [mode, setMode] = useState('encode')
  const [text, setText] = useState('Tools for everything.')
  const [copied, copy] = useCopy()

  let output = '', error = ''
  try {
    output = mode === 'encode' ? btoaUtf8(text) : atobUtf8(text)
  } catch {
    error = 'This is not valid Base64. Check the input and try again.'
  }
  const swap = () => {
    setText(output)
    setMode(mode === 'encode' ? 'decode' : 'encode')
  }
  return (
    <div className="stack">
      <Segmented options={[{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }]} value={mode} onChange={setMode} />
      <div className="card input-card">
        <div className="card-head">
          <span className="card-title">{mode === 'encode' ? 'Plain text' : 'Base64'}</span>
          <ClearButton onClick={() => setText('')} />
        </div>
        <textarea className="input mono-input" rows={5} value={text} spellCheck={false} autoFocus aria-label={mode === 'encode' ? 'Plain text to encode' : 'Base64 to decode'}
          placeholder={mode === 'encode' ? 'Hello, world!' : 'SGVsbG8sIHdvcmxkIQ=='}
          onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="row-between">
        <span className="section-label">{mode === 'encode' ? 'Encoded' : 'Decoded'}</span>
        <div className="row-gap">
          <button className="btn ghost" onClick={swap} disabled={!!error || !output}>Use as input ↕</button>
          <CopyButton value={output} copy={copy} copiedKey={copied} label="Copy result" disabled={!!error} />
        </div>
      </div>
      <div className={`card output-card ${error ? 'error' : ''}`}>
        {error ? <span className="error-text">{error}</span> : output ? <pre className="output pre">{output}</pre> : <span className="placeholder">Result appears here…</span>}
      </div>
    </div>
  )
}

export function CountTool() {
  const [text, setText] = useState('')
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const chars = [...text].length
  const charsNoSpace = [...text.replace(/\s/g, '')].length
  const lines = text ? text.split(/\r\n|\r|\n/).length : 0
  const sentences = text.trim() ? (text.match(/[^.!?]+[.!?]+/g) || []).length || 1 : 0
  const paragraphs = text.trim() ? text.trim().split(/\n\s*\n/).length : 0
  const mins = words / 230
  const reading = !words ? '0' : mins < 1 ? 'less than 1' : String(Math.round(mins))
  const stats = [
    { label: 'Words', value: words },
    { label: 'Characters', value: chars },
    { label: 'No spaces', value: charsNoSpace },
    { label: 'Lines', value: lines },
    { label: 'Sentences', value: sentences },
    { label: 'Paragraphs', value: paragraphs },
  ]
  return (
    <div className="stack">
      <div className="card input-card">
        <div className="card-head">
          <span className="card-title">Text</span>
          <ClearButton onClick={() => setText('')} />
        </div>
        <textarea className="input" rows={8} value={text} placeholder="Paste your text here…" aria-label="Text to count" autoFocus onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="stat-grid">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <span className="stat-value">{s.value.toLocaleString()}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </div>
      <p className="footnote">Reading time: {reading} min · based on 230 words per minute</p>
    </div>
  )
}
