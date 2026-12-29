import { Search, Sun, Moon, Sliders, Back, Help } from '../icons.jsx'
import { isMac } from '../lib/platform.js'

export default function Header({ tool, backLabel = 'All tools', onBack, theme, onHome, onOpenSearch, onToggleTheme, onOpenSettings, onOpenShortcuts }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        {tool && (
          <button
            type="button"
            className="icon-btn nav-back"
            onClick={onBack}
            aria-label={`Back to ${backLabel}`}
            title={`Back to ${backLabel}`}
          >
            <Back size={19} />
          </button>
        )}
        <button type="button" className="brand" onClick={onHome} aria-label="util. — Go to the dashboard">
          util<span className="brand-dot">.</span>
        </button>

        {tool && (
          <nav className="crumbs" aria-label="Breadcrumb">
            <span className="crumb-sep" aria-hidden="true">/</span>
            <button type="button" className="crumb-link" onClick={onBack}>{backLabel}</button>
            <span className="crumb-sep" aria-hidden="true">/</span>
            <span className="crumb" aria-current="page">{tool.name}</span>
          </nav>
        )}

        <div className="top-actions">
          <button type="button" className="search-trigger" onClick={onOpenSearch} aria-label="Search tools">
            <Search size={16} />
            <span className="search-trigger-text">Search tools…</span>
            <kbd>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            className="icon-btn help-btn"
            onClick={onOpenShortcuts}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
          >
            <Help size={18} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label="Open settings"
            title="Settings"
          >
            <Sliders size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}
