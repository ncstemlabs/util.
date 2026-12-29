import { useMemo, useRef, useState } from 'react'
import { encodeQR, QR_MAX_BYTES, qrByteLength } from '../../lib/qr.js'
import { ClearButton } from '../../components/ui.jsx'

const QUIET = 4

function qrPath(modules, size) {
  let d = ''
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (modules[y][x]) d += `M${x + QUIET} ${y + QUIET}h1v1h-1z`
    }
  }
  return d
}

function triggerDownload(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export default function QrTool() {
  const [text, setText] = useState('https://example.com')
  const svgRef = useRef(null)
  const bytes = qrByteLength(text)
  const qr = useMemo(() => encodeQR(text), [text])

  const downloadSvg = () => {
    const svg = svgRef.current
    if (!svg || !qr.ok) return
    // XMLSerializer adds the SVG namespace itself; adding it again would make
    // the file invalid XML, so the serialized string is used as it is.
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(svg)
    triggerDownload(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }), 'qr-code.svg')
  }

  const downloadPng = () => {
    if (!qr.ok) return
    const scale = 12
    const px = (qr.size + QUIET * 2) * scale
    const canvas = document.createElement('canvas')
    canvas.width = px
    canvas.height = px
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, px, px)
    ctx.fillStyle = '#000000'
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (qr.modules[y][x]) ctx.fillRect((x + QUIET) * scale, (y + QUIET) * scale, scale, scale)
      }
    }
    canvas.toBlob((blob) => blob && triggerDownload(blob, 'qr-code.png'), 'image/png')
  }

  return (
    <div className="stack">
      <div className="card input-card">
        <div className="card-head">
          <span className="card-title">Text or link</span>
          <ClearButton onClick={() => setText('')} />
        </div>
        <textarea className="input" rows={3} value={text} spellCheck={false} autoFocus aria-label="Text or link to encode"
          placeholder="https://example.com" onChange={(e) => setText(e.target.value)} />
      </div>

      {qr.error === 'empty' ? (
        <div className="empty">Type a link or some text to make a QR code.</div>
      ) : qr.error === 'long' ? (
        <div className="card output-card error">
          <span className="error-text">Too long: {qr.bytes} of {qr.max} bytes. Shorten the text or link.</span>
        </div>
      ) : (
        <>
          <div className="card qr-card">
            <div className="qr-frame">
              <svg ref={svgRef} className="qr-svg" viewBox={`0 0 ${qr.size + QUIET * 2} ${qr.size + QUIET * 2}`}
                role="img" aria-label="QR code for the text above" shapeRendering="crispEdges">
                <rect width={qr.size + QUIET * 2} height={qr.size + QUIET * 2} fill="#ffffff" />
                <path d={qrPath(qr.modules, qr.size)} fill="#000000" />
              </svg>
            </div>
            <span className="footnote center">Scan with a phone camera · {bytes} of {QR_MAX_BYTES} bytes used</span>
          </div>
          <div className="row-between">
            <span className="footnote">Black on white, so it scans in dark and light mode. The code never leaves your device.</span>
            <div className="row-gap">
              <button type="button" className="btn ghost" onClick={downloadPng}>Download PNG</button>
              <button type="button" className="btn ghost" onClick={downloadSvg}>Download SVG</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
