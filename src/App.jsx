import { useCallback, useEffect, useState } from 'react'
import { TOOLS, toolById, categoryById } from './tools/registry.js'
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

export default function App() {
  // Theme: dark is the default. Stored as a plain string so the inline script in
  // index.html can apply it before first paint.
  const [theme, setTheme] = useState(() => (readString('theme', 'dark') === 'light' ? 'light' : 'dark'))
  const [favorites, setFavorites] = useState(() => sanitizeList(readJSON('favorites', [])))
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
  const closePalette = useCallback(() => setPaletteOpen(false), [])
  const closeSettings = useCallback(() => setSettingsOpen(false), [])

  // Persist preferences and apply the theme to the document.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    writeString('theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0f0f11' : '#f5f5f7')
  }, [theme])

  useEffect(() => {
    writeJSON('favorites', favorites)
  }, [favorites])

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

  useEffect(() => {
    const tool = route ? toolById[route] : null
    document.title = tool ? `${tool.name} · util.` : 'util. — Tools for everything.'
    if (tool) {
      setRecent((r) => (r[0] === tool.id ? r : [tool.id, ...r.filter((x) => x !== tool.id)].slice(0, MAX_RECENT)))
    }
    setPaletteOpen(false)
    window.scrollTo(0, 0)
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
    }
    if (window.location.hash) window.location.hash = ''
    setRoute(getRoute())
  }, [])

  const toggleFavorite = useCallback((id) => {
    if (!toolById[id]) return
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]))
  }, [])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])

  const clearFavorites = useCallback(() => setFavorites([]), [])
  const clearRecent = useCallback(() => setRecent([]), [])

  const resetEverything = useCallback(() => {
    clearAll()
    setTheme('dark')
    setFavorites([])
    setRecent([])
    setSettings(DEFAULT_SETTINGS)
    setQuery('')
    setCategory('all')
    setSettingsOpen(false)
    if (window.location.hash) window.location.hash = ''
    setRoute(getRoute())
  }, [])

  const tool = route ? toolById[route] : null

  return (
    <div className="app">
      <Header
        tool={tool}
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
            isFavorite={favorites.includes(tool.id)}
            onToggleFavorite={() => toggleFavorite(tool.id)}
            onBack={() => goHome(false)}
          >
            <ErrorBoundary key={tool.id} onReset={() => goHome(true)}>
              <tool.Component />
            </ErrorBoundary>
          </ToolView>
        ) : (
          <Dashboard
            tools={TOOLS}
            query={query}
            onQuery={setQuery}
            category={category}
            onCategory={setCategory}
            favorites={favorites}
            recent={recent}
            onOpen={openTool}
            onToggleFavorite={toggleFavorite}
          />
        )}
      </main>

      {paletteOpen && (
        <CommandPalette onClose={closePalette} onOpen={openTool} recent={recent} />
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={closeSettings}
        theme={theme}
        onChangeTheme={setTheme}
        sound={settings.sound}
        onChangeSound={(v) => setSettings((s) => ({ ...s, sound: v }))}
        favoritesCount={favorites.length}
        recentCount={recent.length}
        onClearFavorites={clearFavorites}
        onClearRecent={clearRecent}
        onResetAll={resetEverything}
      />
    </div>
  )
}
