import { useCallback, useEffect, useRef, useState } from 'react'
import { TOOLS, DEFAULT_PINS, toolById, categoryById } from './tools/registry.js'
import { readString, writeString, readJSON, writeJSON, clearAll } from './lib/storage.js'
import Header from './components/Header.jsx'
import Dashboard from './components/Dashboard.jsx'
import ToolView from './components/ToolView.jsx'
import CommandPalette from './components/CommandPalette.jsx'
import SettingsModal from './components/SettingsModal.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

const MAX_RECENT = 6
const DEFAULT_SETTINGS = { sound: true }

function getRoute() {
  const h = window.location.hash.replace(/^#\/?/, '')
  return h && toolById[h] ? h : null
}

function sanitizeList(value, limit) {
  if (!Array.isArray(value)) return []
  const out = []
  for (const id of value) {
    if (typeof id === 'string' && toolById[id] && !out.includes(id)) out.push(id)
  }
  return limit ? out.slice(0, limit) : out
}

function sameList(a, b) {
  return a.length === b.length && a.every((x, i) => x === b[i])
}

// Pinned tools: the default set is always there on a first visit. If the
// visitor starred tools in the earlier "Favorites" version, keep those too.
function readInitialPins() {
  const stored = readJSON('pins', null)
  if (Array.isArray(stored)) return sanitizeList(stored)
  const legacy = sanitizeList(readJSON('favorites', []))
  return sanitizeList([...DEFAULT_PINS, ...legacy])
}

export default function App() {
  // Theme: dark is the default. Stored as a plain string so the inline script in
  // index.html can apply it before first paint.
  const [theme, setTheme] = useState(() => (readString('theme', 'dark') === 'light' ? 'light' : 'dark'))
  const [pins, setPins] = useState(readInitialPins)
  const [recent, setRecent] = useState(() => sanitizeList(readJSON('recent', []), MAX_RECENT))
  const [settings, setSettings] = useState(() => {
    const saved = readJSON('settings', {})
    return { sound: !(saved && saved.sound === false) }
  })
  const [route, setRoute] = useState(getRoute)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [toast, setToast] = useState('')
  const toastTimer = useRef()
  const homeScrollRef = useRef(0)
  const prevRouteRef = useRef(route)
  const skipRestoreRef = useRef(false)
  const [returnFocus, setReturnFocus] = useState(null)
  const closePalette = useCallback(() => setPaletteOpen(false), [])
  const closeSettings = useCallback(() => setSettingsOpen(false), [])

  const showToast = useCallback((message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2400)
  }, [])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  // Persist preferences and apply the theme to the document.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    writeString('theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0f0f11' : '#f5f5f7')
  }, [theme])

  useEffect(() => {
    writeJSON('pins', pins)
  }, [pins])

  useEffect(() => {
    writeJSON('recent', recent)
  }, [recent])

  useEffect(() => {
    writeJSON('settings', settings)
  }, [settings])

  // Hash routing keeps every tool linkable and the back button working.
  useEffect(() => {
    const onHash = () => setRoute(getRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Remember how far down the dashboard was scrolled, so returning from a tool
  // lands on the same spot instead of the top of a long list.
  useEffect(() => {
    if (route) return
    const onScroll = () => {
      homeScrollRef.current = window.scrollY
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [route])

  useEffect(() => {
    const tool = route ? toolById[route] : null
    document.title = tool ? `${tool.name} · util.` : 'util. — Tools for everything.'
    if (tool) {
      setReturnFocus(tool.id)
      setRecent((r) => (r[0] === tool.id ? r : [tool.id, ...r.filter((x) => x !== tool.id)].slice(0, MAX_RECENT)))
      window.scrollTo(0, 0)
    } else {
      const returning = prevRouteRef.current && !skipRestoreRef.current
      window.scrollTo(0, returning ? homeScrollRef.current : 0)
    }
    prevRouteRef.current = route
    skipRestoreRef.current = false
    setPaletteOpen(false)
  }, [route])

  // Global shortcut: Cmd/Ctrl + K opens the quick search.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSettingsOpen(false)
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const openTool = useCallback((id) => {
    if (!toolById[id]) return
    setPaletteOpen(false)
    setSettingsOpen(false)
    if (getRoute() !== id) window.location.hash = '/' + id
  }, [])

  const goHome = useCallback((resetFilters = false) => {
    setPaletteOpen(false)
    setSettingsOpen(false)
    if (resetFilters) {
      setQuery('')
      setCategory('all')
      setReturnFocus(null)
      skipRestoreRef.current = true
      if (getRoute() === null) window.scrollTo(0, 0)
    }
    if (window.location.hash) window.location.hash = ''
    setRoute(getRoute())
  }, [])

  const togglePin = useCallback((id) => {
    const tool = toolById[id]
    if (!tool) return
    const pinned = pins.includes(id)
    setPins(pinned ? pins.filter((x) => x !== id) : [id, ...pins])
    showToast(pinned ? `${tool.name} unpinned` : `${tool.name} pinned to the top`)
  }, [pins, showToast])

  const restoreDefaultPins = useCallback(() => {
    setPins([...DEFAULT_PINS])
    showToast('Default pins restored')
  }, [showToast])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])

  const clearRecent = useCallback(() => setRecent([]), [])

  const resetEverything = useCallback(() => {
    clearAll()
    setTheme('dark')
    setPins([...DEFAULT_PINS])
    setRecent([])
    setSettings(DEFAULT_SETTINGS)
    setQuery('')
    setCategory('all')
    setReturnFocus(null)
    setSettingsOpen(false)
    skipRestoreRef.current = true
    if (window.location.hash) window.location.hash = ''
    setRoute(getRoute())
    showToast('Everything reset')
  }, [showToast])

  const tool = route ? toolById[route] : null
  const related = tool ? TOOLS.filter((t) => t.category === tool.category && t.id !== tool.id) : []
  // The back link and the breadcrumb name the place they return to.
  const backLabel = query.trim()
    ? 'Search results'
    : category !== 'all'
      ? categoryById[category]?.name || 'All tools'
      : 'All tools'

  return (
    <div className="app">
      <Header
        tool={tool}
        backLabel={backLabel}
        onBack={() => goHome(false)}
        theme={theme}
        onHome={() => goHome(true)}
        onOpenSearch={() => setPaletteOpen(true)}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="main">
        {tool ? (
          <ToolView
            key={tool.id}
            tool={tool}
            category={categoryById[tool.category]}
            isPinned={pins.includes(tool.id)}
            onTogglePin={() => togglePin(tool.id)}
            onBack={() => goHome(false)}
            backLabel={backLabel}
            related={related}
            onOpen={openTool}
          >
            <ErrorBoundary key={tool.id} onReset={() => goHome(true)}>
              <tool.Component />
            </ErrorBoundary>
          </ToolView>
        ) : (
          <Dashboard
            query={query}
            onQuery={setQuery}
            category={category}
            onCategory={setCategory}
            pins={pins}
            recent={recent}
            onOpen={openTool}
            onTogglePin={togglePin}
            onRestorePins={restoreDefaultPins}
            returnFocusId={returnFocus}
          />
        )}
      </main>

      {paletteOpen && (
        <CommandPalette onClose={closePalette} onOpen={openTool} recent={recent} pins={pins} />
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={closeSettings}
        theme={theme}
        onChangeTheme={setTheme}
        sound={settings.sound}
        onChangeSound={(v) => setSettings((s) => ({ ...s, sound: v }))}
        pinsCount={pins.length}
        pinsAreDefault={sameList(pins, DEFAULT_PINS)}
        totalTools={TOOLS.length}
        onRestorePins={restoreDefaultPins}
        recentCount={recent.length}
        onClearRecent={clearRecent}
        onResetAll={resetEverything}
      />

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite" aria-atomic="true">
        {toast}
      </div>
    </div>
  )
}
