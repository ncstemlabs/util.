import { useEffect, useMemo, useRef, useState } from 'react'
import { standardizeBarcode, code128, ean13, upca, BARCODE_FORMATS, parseColor, rgbToHex, rgbToHsl, hslToRgb, contrastRatio, formatUnix, parseDateText, digests, inspectUrl } from '../lib/logic.js'
import { useCopy, CopyButton, Segmented, ResultRow, ClearButton, Field } from '../components/ui.jsx'

/* ---------------- Barcode ---------------- */
const QUIET = 4
const GUARD_PAD = 14 // extra room left and right for the human-readable digits

const MONO = 'SF Mono, ui-monospace, monospace'

function BarcodeArt({ bits, guards = [], height = 120, showGuides = true, label, labelDigit, labelStart, padX = 0 }) {
  const total = bits.length + QUIET * 2 + padX * 2
  const x0 = QUIET + padX
  const isGuard = (i) => guards.some(([a, b]) => i >= a && i < b)
  const maxH = height
  return (
    <svg className="barcode-svg" viewBox={`0 0 ${total} ${maxH + 30}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <rect width={total} height={maxH + 30} fill="#fff" />
      {[...bits].map((b, i) =>
        b === '1' ? (
          <rect key={i} x={x0 + i} y={showGuides && isGuard(i) ? 0 : 10} width={1.03} height={maxH - (showGuides && isGuard(i) ? 0 : 10)} fill="#000" />
        ) : null
      )}
      {labelDigit != null && (
        <>
          <text x={x0 - 4} y={maxH - 1} fontSize={12} fontFamily={MONO} textAnchor="end" fill="#000">{labelDigit}</text>
          <text x={total / 2} y={maxH + 22} fontSize={11.5} fontFamily={MONO} letterSpacing="1.2" textAnchor="middle" fill="#000">{labelStart}</text>
        </>
      )}
      {labelDigit == null && labelStart != null && (
        <text x={total / 2} y={maxH + 22} fontSize={12} fontFamily={MONO} letterSpacing="2" textAnchor="middle" fill="#000">{labelStart}</text>
      )}
    </svg>
  )
}

export function BarcodeTool() {
  const [format, setFormat] = useState('code128')
  const [raw, setRaw] = useState('util-2026')
  const [copied, copy] = useCopy()
  const svgWrapRef = useRef(null)
  const result = useMemo(() => standardizeBarcode(format, raw), [format, raw])

  let art = null
  if (result.ok) {
    if (format === 'code128') art = <BarcodeArt bits={code128(result.value)} height={110} showGuides={false} label="Code 128 barcode" labelStart={result.value} />
    if (format === 'ean13') {
      const e = ean13(result.value)
      art = <BarcodeArt bits={e.bits} guards={e.guards} padX={GUARD_PAD} label="EAN-13 barcode" labelDigit={e.firstDigit}
        labelStart={`${result.value.slice(1, 7)} ${result.value.slice(7)}`} />
    }
    if (format === 'upca') {
      const u = upca(result.value)
      art = <BarcodeArt bits={u.bits} guards={u.guards} padX={GUARD_PAD} label="UPC-A barcode" labelStart={result.value} />
    }
  }

  const downloadSvg = () => {
    const svg = svgWrapRef.current && svgWrapRef.current.querySelector('svg')
    if (!svg || !result.ok) return
    // Serialize the rendered SVG node, not a React element. Add the namespace so
    // the file also opens correctly when loaded on its own.
    const xml = new XMLSerializer().serializeToString(svg).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${String(result.value).replace(/[^\w.-]+/g, '_') || 'barcode'}.svg`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
  }

  return (
    <div className="stack">
      <Segmented options={BARCODE_FORMATS.map((f) => ({ value: f.id, label: f.label }))} value={format} onChange={setFormat} />
      <div className="card input-card">
        <div className="card-head">
          <span className="card-title">{BARCODE_FORMATS.find((f) => f.id === format).hint}</span>
          <ClearButton onClick={() => setRaw('')} />
        </div>
        <input className="input mono-input" value={raw} autoFocus spellCheck={false} aria-label="Barcode value"
          onChange={(e) => setRaw(e.target.value)} placeholder={format === 'code128' ? 'Any text' : format === 'ean13' ? '400638133393' : '03600029145'} />
      </div>
      {!result.ok ? (
        <div className="card output-card error"><span className="error-text">{result.error}</span></div>
      ) : (
        <>
          <div className="card code-card" ref={svgWrapRef}>
            {art}
          </div>
          <div className="row-between">
            <span className="footnote">{result.note || ' '}</span>
            <div className="row-gap">
              <button className="btn ghost" onClick={downloadSvg}>Download SVG</button>
              <CopyButton value={result.value} copy={copy} copiedKey={copied} label="Copy value" />
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/* ---------------- Color ---------------- */
const PRESETS = ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE', '#5AC8FA', '#FF2D55', '#1C1C1E']

export function ColorTool() {
  const [input, setInput] = useState('#007AFF')
  const [copied, copy] = useCopy()
  const rgb = parseColor(input)
  const valid = !!rgb
  const safe = rgb || { r: 0, g: 0, b: 0 }
  const hex = rgbToHex(safe.r, safe.g, safe.b)
  const { h, s, l } = rgbToHsl(safe.r, safe.g, safe.b)
  const onWhite = contrastRatio(safe, { r: 255, g: 255, b: 255 })
  const onBlack = contrastRatio(safe, { r: 0, g: 0, b: 0 })
  const textOnColor = onWhite > onBlack ? 'white' : 'black'

  const setHsl = (nh, ns, nl) => {
    const c = hslToRgb(nh, ns, nl)
    setInput(rgbToHex(c.r, c.g, c.b))
  }

  return (
    <div className="stack">
      <div className="color-hero card" style={{ '--swatch': hex, '--swatch-text': textOnColor }}>
        <div className="swatch" style={{ background: valid ? hex : 'transparent' }}>
          {valid && (
            <div className="swatch-meta">
              <span className="swatch-hex">{hex}</span>
              <span className="swatch-rgb">rgb({safe.r}, {safe.g}, {safe.b})</span>
            </div>
          )}
        </div>
        <div className="color-inputs">
          <Field label="Any format: HEX, RGB, HSL">
            <input className="input mono-input" value={input} spellCheck={false} autoFocus aria-label="Color value" onChange={(e) => setInput(e.target.value)} placeholder="#007AFF or rgb(0 122 255)" />
          </Field>
          <div className="preset-row">
            {PRESETS.map((p) => <button key={p} className="preset" style={{ background: p }} aria-label={p} onClick={() => setInput(p)} />)}
            <label className="preset custom" title="Pick a color">
              <input type="color" value={valid ? hex : '#000000'} onChange={(e) => setInput(e.target.value.toUpperCase())} />
              +
            </label>
          </div>
        </div>
      </div>
      {!valid ? (
        <div className="card output-card error"><span className="error-text">Could not read this color. Try #007AFF, rgb(0, 122, 255) or hsl(211, 100%, 50%).</span></div>
      ) : (
        <>
          <div className="card list-card">
            <ResultRow id="hex" label="HEX" value={hex} copy={copy} copied={copied} />
            <ResultRow id="rgb" label="RGB" value={`rgb(${safe.r}, ${safe.g}, ${safe.b})`} copy={copy} copied={copied} />
            <ResultRow id="hsl" label="HSL" value={`hsl(${h}, ${s}%, ${l}%)`} copy={copy} copied={copied} />
          </div>
          <div className="hsl-controls card">
            {[['Hue', h, 0, 360, 'deg'], ['Saturation', s, 0, 100, '%'], ['Lightness', l, 0, 100, '%']].map(([name, val, min, max, unit], i) => (
              <label className="range" key={name}>
                <span className="field-label">{name} <b>{val}{unit}</b></span>
                <input type="range" min={min} max={max} value={val} style={{ '--pct': ((val - min) / (max - min)) * 100 + '%' }}
                  className={i === 0 ? 'hue-range' : ''}
                  onChange={(e) => { const v = Number(e.target.value); setHsl(i === 0 ? v : h, i === 1 ? v : s, i === 2 ? v : l) }} />
              </label>
            ))}
          </div>
          <div className="contrast-grid">
            <div className="card contrast">
              <span className="contrast-ratio">{onWhite.toFixed(2)}</span>
              <span className="field-label">Contrast on white</span>
              <span className={`badge ${onWhite >= 4.5 ? 'aa' : onWhite >= 3 ? 'aa-large' : 'fail'}`}>{onWhite >= 7 ? 'AAA' : onWhite >= 4.5 ? 'AA' : onWhite >= 3 ? 'AA Large' : 'Fail'}</span>
            </div>
            <div className="card contrast">
              <span className="contrast-ratio">{onBlack.toFixed(2)}</span>
              <span className="field-label">Contrast on black</span>
              <span className={`badge ${onBlack >= 4.5 ? 'aa' : onBlack >= 3 ? 'aa-large' : 'fail'}`}>{onBlack >= 7 ? 'AAA' : onBlack >= 4.5 ? 'AA' : onBlack >= 3 ? 'AA Large' : 'Fail'}</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/* ---------------- Unix Time ---------------- */
export function TimestampTool() {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000))
  const [input, setInput] = useState(() => String(Math.floor(Date.now() / 1000)))
  const [live, setLive] = useState(true)
  const [copied, copy] = useCopy()

  useEffect(() => {
    if (!live) return
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000)
    return () => clearInterval(id)
  }, [live])

  const parsed = parseDateText(input)
  const asSeconds = parsed ? (parsed.ms ? Math.floor(parsed.seconds) : parsed.seconds) : null
  const info = parsed ? formatUnix(asSeconds) : null

  return (
    <div className="stack">
      <div className="now-card card">
        <div>
          <span className="field-label">Right now{live ? ' · live' : ''}</span>
          <div className="now-value tabular">{now.toLocaleString()}</div>
          <div className="footnote">{new Date(now * 1000).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'medium' })}</div>
        </div>
        <div className="row-gap">
          <button className="btn ghost" onClick={() => { setLive(!live) }}>{live ? 'Pause' : 'Resume'}</button>
          <CopyButton value={now} copy={copy} copiedKey={copied} keyName="now" />
          <button className="btn primary sm" onClick={() => { setInput(String(now)); }}>Use</button>
        </div>
      </div>
      <div className="card input-card">
        <div className="card-head">
          <span className="card-title">Epoch seconds or any date</span>
          <ClearButton onClick={() => setInput('')} />
        </div>
        <input className="input mono-input" value={input} spellCheck={false} autoFocus aria-label="Epoch seconds or date"
          placeholder="1766140000 or 2026-12-19T12:00:00" onChange={(e) => setInput(e.target.value)} />
      </div>
      {!input.trim() ? <div className="empty">Enter a timestamp or a date to convert it.</div>
        : !info ? <div className="card output-card error"><span className="error-text">Could not read this value. Try 1766140000 or 2026-12-19.</span></div>
        : (
          <div className="card list-card">
            <ResultRow id="sec" label="Unix time (s)" value={String(info.seconds)} copy={copy} copied={copied} />
            <ResultRow id="ms" label="Unix time (ms)" value={String(info.seconds * 1000)} copy={copy} copied={copied} />
            <ResultRow id="iso" label="ISO 8601" value={info.iso} copy={copy} copied={copied} />
            <ResultRow id="loc" label="Local time" value={info.local} copy={copy} copied={copied} />
            <ResultRow id="utc" label="UTC" value={info.utc} copy={copy} copied={copied} />
            <ResultRow id="rel" label="Relative" value={info.relative} copy={copy} copied={copied} mono={false} />
          </div>
        )}
    </div>
  )
}

/* ---------------- Hash ---------------- */
export function HashTool() {
  const [text, setText] = useState('')
  const [rows, setRows] = useState(null)
  const [upper, setUpper] = useState(false)
  const [copied, copy] = useCopy()

  useEffect(() => {
    let alive = true
    digests(text).then((d) => alive && setRows(d)).catch(() => alive && setRows([]))
    return () => { alive = false }
  }, [text])

  const failed = rows && rows.length > 0 && rows.every((r) => r.error)
  return (
    <div className="stack">
      <div className="card input-card">
        <div className="card-head">
          <span className="card-title">Text to hash</span>
          <ClearButton onClick={() => setText('')} />
        </div>
        <textarea className="input mono-input" rows={4} value={text} spellCheck={false} autoFocus aria-label="Text to hash" placeholder="Type text to hash…" onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="row-between">
        <span className="section-label">Digests</span>
        <div className="row-gap">
          <button className={`btn ghost ${upper ? 'is-on' : ''}`} onClick={() => setUpper(!upper)} aria-pressed={upper}>UPPERCASE</button>
        </div>
      </div>
      {failed && (
        <div className="card output-card error"><span className="error-text">This browser does not allow hashing here. Open the site over HTTPS or on localhost.</span></div>
      )}
      {rows == null && <div className="card output-card"><span className="placeholder">Digests appear here…</span></div>}
      {rows != null && (
      <div className="card list-card">
        {(rows || []).filter((r) => !r.error || !failed).map((r) => (
          <ResultRow key={r.name} id={r.name} label={r.name}
            value={r.error ? 'Not available in this browser' : upper ? r.value.toUpperCase() : r.value}
            copy={copy} copied={copied} mono={!r.error} />
        ))}
      </div>
      )}
      <p className="footnote">Hashing runs on your device with the Web Crypto API. Text never leaves this page.</p>
    </div>
  )
}

/* ---------------- URL Inspector ---------------- */
export function UrlTool() {
  const [text, setText] = useState('https://example.com:8080/products/sneakers?size=42&color=blue&sort=price#reviews')
  const [copied, copy] = useCopy()
  const data = inspectUrl(text)
  return (
    <div className="stack">
      <div className="card input-card">
        <div className="card-head">
          <span className="card-title">URL</span>
          <ClearButton onClick={() => setText('')} />
        </div>
        <input className="input mono-input" value={text} spellCheck={false} autoFocus aria-label="URL to inspect" placeholder="https://…" onChange={(e) => setText(e.target.value)} />
      </div>
      {!data ? <div className="empty">Paste a link above to break it apart.</div>
        : data.error ? <div className="card output-card error"><span className="error-text">{data.error}</span></div>
        : (
          <>
            <div className="card list-card">
              {[
                ['Protocol', data.protocol], ['Host', data.host], ['Hostname', data.hostname], ['Port', data.port],
                ['Path', data.path], ['Query', data.query || '(none)'], ['Fragment', data.hash || '(none)'], ['User', data.username],
              ].map(([label, value]) => (
                <ResultRow key={label} id={label} label={label} value={value} copy={copy} copied={copied} />
              ))}
            </div>
            {data.params.length > 0 && (
              <>
                <span className="section-label">Query parameters · {data.params.length}</span>
                <div className="card param-table">
                  {data.params.map((p, i) => (
                    <div className="param-row" key={i}>
                      <span className="param-key mono">{p.key}</span>
                      <span className="param-val mono">{p.value || '(empty)'}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
            <div className="card list-card">
              <ResultRow id="encoded" label="Encoded" value={data.encoded} copy={copy} copied={copied} />
            </div>
          </>
        )}
    </div>
  )
}

/* ---------------- Number Base ---------------- */
const BASES = [['dec', 'Decimal', 10, /^[0-9]+$/], ['bin', 'Binary', 2, /^[01]+$/], ['hex', 'Hexadecimal', 16, /^[0-9a-f]+$/i], ['oct', 'Octal', 8, /^[0-7]+$/]]

export function NumberTool() {
  const [active, setActive] = useState('dec')
  const [input, setInput] = useState('255')
  const [copied, copy] = useCopy()
  const base = BASES.find(([id]) => id === active)
  const clean = input.trim().replace(/_|\s/g, '')
  const valid = clean === '' || base[3].test(clean)
  const value = valid && clean ? BigInt(base[2] === 16 ? '0x' + clean : base[2] === 8 ? '0o' + clean : base[2] === 2 ? '0b' + clean : clean) : null

  const setFrom = (id, v) => { setActive(id); setInput(v) }

  return (
    <div className="stack">
      <div className="base-grid">
        {BASES.map(([id, label, radix]) => {
          const out = value == null ? '' : id === active ? input : value.toString(radix).toUpperCase()
          return (
            <div className={`card base-field ${id === active ? 'active' : ''}`} key={id}>
              <div className="card-head">
                <span className="card-title">{label}</span>
                <CopyButton value={out} copy={copy} copiedKey={copied} keyName={id} label="Copy" className="tiny" />
              </div>
              <input className="input mono-input big" value={out} spellCheck={false} placeholder="0" aria-label={`${label} value`}
                onFocus={() => id !== active && setFrom(id, value == null ? '' : value.toString(radix).toUpperCase())}
                onChange={(e) => setFrom(id, e.target.value)} />
            </div>
          )
        })}
      </div>
      {!valid && <div className="card output-card error"><span className="error-text">“{input}” is not a valid {base[1].toLowerCase()} number.</span></div>}
      {valid && value != null && (
        <div className="card list-card">
          <ResultRow id="width" label="Bit length" value={String(value.toString(2).length)} copy={copy} copied={copied} />
          <ResultRow id="grouped" label="Binary (4-bit groups)" value={value.toString(2).padStart(Math.ceil(value.toString(2).length / 4) * 4, '0').replace(/(.{4})(?=.)/g, '$1 ')} copy={copy} copied={copied} />
        </div>
      )}
    </div>
  )
}
