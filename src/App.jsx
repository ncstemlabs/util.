import { useCallback, useEffect, useRef, useState } from 'react'
import { CATEGORIES, TOOLS, DEFAULT_PINS, toolById, categoryById } from './tools/registry.js'
import { readString, writeString, readJSON, writeJSON, clearAll } from './lib/storage.js'
import Header from './components/Header.jsx'
import Dashboard from './components/Dashboard.jsx'
import ToolView from './components/ToolView.jsx'
import CommandPalette from './components/CommandPalette.jsx'
import SettingsModal from './components/SettingsModal.jsx'
import ShortcutsModal from './components/ShortcutsModal.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

const MAX_RECENT = 6
const DEFAULT_SETTINGS = { sound: true }

// Hash routes: #/tool-id opens a tool; #/category-id opens that category list.
// Empty or unknown hashes show the home page with all tools.
function parseHash() {
  let id = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '')
  try {
    id = decodeURIComponent(id)
  } catch {
    /* keep the raw hash */
  }
  if (toolById[id]) return { tool: id }
  if (categoryById[id]) return { tab: id }
  return null
}

// Change the address bar without a reload. pushState does not fire hashchange,
// so callers apply the route themselves right after.
function pushLocation(hash) {
  const base = window.location.pathname + window.location.search
  const target = base + (hash ? '#' + hash : '')
  if (target !== window.location.pathname + window.location.search + window.location.hash) {
    window.history.pushState(null, '', target)
  }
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
  const [route, setRoute] = useState(() => parseHash()?.tool || null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(() => parseHash()?.tab || 'all')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [toast, setToast] = useState('')
  const toastTimer = useRef()
  const homeScrollRef = useRef(0)
  const prevRouteRef = useRef(route)
  const skipRestoreRef = useRef(false)
  const [returnFocus, setReturnFocus] = useState(null)
  const closePalette = useCallback(() => setPaletteOpen(false), [])
  const closeSettings = useCallback(() => setSettingsOpen(false), [])
  const closeShortcuts = useCallback(() => setShortcutsOpen(false), [])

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

  // Keep state in sync with the address bar for in-app navigation, links and
  // the browser back/forward buttons.
  const applyLocation = useCallback(() => {
    const parsed = parseHash()
    if (parsed?.tool) {
      setRoute(parsed.tool)
      return
    }
    setRoute(null)
    setCategory(parsed?.tab || 'all')
  }, [])

  useEffect(() => {
    const onLocation = () => applyLocation()
    window.addEventListener('hashchange', onLocation)
    window.addEventListener('popstate', onLocation)
    return () => {
      window.removeEventListener('hashchange', onLocation)
      window.removeEventListener('popstate', onLocation)
    }
  }, [applyLocation])

  // Page title names the open tool, the active category or the search.
  useEffect(() => {
    const tool = route ? toolById[route] : null
    if (tool) document.title = `${tool.name} · util.`
    else if (query.trim()) document.title = 'Search results · util.'
    else if (category !== 'all' && categoryById[category]) document.title = `${categoryById[category].name} · util.`
    else document.title = 'util. — Tools for everything.'
  }, [route, category, query])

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
        setShortcutsOpen(false)
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const openPalette = useCallback(() => {
    setSettingsOpen(false)
    setShortcutsOpen(false)
    setPaletteOpen(true)
  }, [])

  const openSettings = useCallback(() => {
    setPaletteOpen(false)
    setShortcutsOpen(false)
    setSettingsOpen(true)
  }, [])

  const openShortcuts = useCallback(() => {
    setPaletteOpen(false)
    setSettingsOpen(false)
    setShortcutsOpen(true)
  }, [])

  // Search covers every tool, so typing a search on a category link moves the
  // page back to the clean All-tools address. The entry is replaced, not added.
  const changeQuery = useCallback((value) => {
    setQuery(value)
    if (value.trim() && category !== 'all') {
      setCategory('all')
      setReturnFocus(null)
      if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }, [category])

  const openTool = useCallback((id) => {
    if (!toolById[id]) return
    setPaletteOpen(false)
    setSettingsOpen(false)
    setShortcutsOpen(false)
    pushLocation('/' + id)
    applyLocation()
  }, [applyLocation])

  // Category tabs are links too: the chosen category lives in the hash, so a
  // copied URL opens the same list. All tools uses a clean URL with no hash.
  const selectCategory = useCallback((id) => {
    const next = id === 'all' || categoryById[id] ? id : 'all'
    setQuery('')
    setCategory(next)
    setReturnFocus(null)
    pushLocation(next === 'all' ? '' : '/' + next)
    applyLocation()
  }, [applyLocation])

  const goHome = useCallback((resetFilters = false) => {
    setPaletteOpen(false)
    setSettingsOpen(false)
    setShortcutsOpen(false)
    if (resetFilters) {
      setQuery('')
      setCategory('all')
      setReturnFocus(null)
      skipRestoreRef.current = true
      pushLocation('')
      applyLocation()
      if (!parseHash()?.tool) window.scrollTo(0, 0)
    } else {
      const keep = categoryById[category] ? category : 'all'
      pushLocation(keep === 'all' ? '' : '/' + keep)
      applyLocation()
    }
  }, [category, applyLocation])

  // Number keys 1–4 switch categories and 0 shows all tools while browsing.
  // "?" opens the shortcut list from anywhere. Keys never fire while typing.
  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (shortcutsOpen || settingsOpen || paletteOpen) return
      if (e.key === '?') {
        e.preventDefault()
        setShortcutsOpen(true)
        return
      }
      if (route) return // an open tool owns its number keys (for example the calculator)
      if (!/^[0-9]$/.test(e.key) || e.shiftKey) return
      const digit = Number(e.key)
      if (digit === 0) {
        e.preventDefault()
        selectCategory('all')
        return
      }
      const cat = CATEGORIES[digit - 1]
      if (cat) {
        e.preventDefault()
        selectCategory(cat.id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [route, shortcutsOpen, settingsOpen, paletteOpen, selectCategory])

  const togglePin = useCallback((id) => {
    const tool = toolById[id]
    if (!tool) return
    const pinned = pins.includes(id)
    setPins(pinned ? pins.filter((x) => x !== id) : [id, ...pins])
    showToast(pinned ? `${tool.name} unpinned` : `${tool.name} pinned to the top`)
  }, [pins, showToast])

  const movePin = useCallback((id, dir) => {
    const i = pins.indexOf(id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= pins.length) return
    const next = pins.slice()
    next[i] = next[j]
    next[j] = id
    setPins(next)
    const tool = toolById[id]
    if (tool) showToast(`${tool.name} moved ${dir < 0 ? 'up' : 'down'}`)
  }, [pins, showToast])

  const unpinAll = useCallback(() => {
    setPins([])
    showToast('All tools unpinned')
  }, [showToast])

  const restoreDefaultPins = useCallback(() => {
    setPins([...DEFAULT_PINS])
    showToast('Default pins restored')
  }, [showToast])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])

  const removeRecent = useCallback((id) => {
    const tool = toolById[id]
    setRecent((list) => list.filter((x) => x !== id))
    if (tool) showToast(`${tool.name} removed from recently used`)
  }, [showToast])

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
    setShortcutsOpen(false)
    skipRestoreRef.current = true
    pushLocation('')
    applyLocation()
    window.scrollTo(0, 0)
    showToast('Everything reset')
  }, [applyLocation, showToast])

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
        onOpenSearch={openPalette}
        onToggleTheme={toggleTheme}
        onOpenSettings={openSettings}
        onOpenShortcuts={openShortcuts}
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
            onQuery={changeQuery}
            category={category}
            onCategory={selectCategory}
            pins={pins}
            recent={recent}
            onOpen={openTool}
            onTogglePin={togglePin}
            onMovePin={movePin}
            onUnpinAll={unpinAll}
            onRestorePins={restoreDefaultPins}
            onRemoveRecent={removeRecent}
            onOpenShortcuts={openShortcuts}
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

      <ShortcutsModal open={shortcutsOpen} onClose={closeShortcuts} />

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite" aria-atomic="true">
        {toast}
      </div>
    </div>
  )
}
