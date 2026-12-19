import { useMemo, useRef } from 'react'
import { CATEGORIES, categoryById, searchTools, toolsInCategory, toolById } from '../tools/registry.js'
import { Search, Close, Star } from '../icons.jsx'
import ToolCard from './ToolCard.jsx'

function ToolGrid({ tools, favorites, onOpen, onToggleFavorite }) {
  return (
    <div className="grid">
      {tools.map((t, i) => (
        <ToolCard
          key={t.id}
          tool={t}
          index={i}
          isFavorite={favorites.includes(t.id)}
          onOpen={onOpen}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  )
}

export default function Dashboard({ query, onQuery, category, onCategory, favorites, recent, onOpen, onToggleFavorite }) {
  const searchRef = useRef(null)
  const searching = query.trim().length > 0
  const results = useMemo(() => searchTools(query), [query])
  const list = useMemo(() => toolsInCategory(category), [category])
  const favTools = useMemo(() => favorites.map((id) => toolById[id]).filter(Boolean), [favorites])
  const recentTools = useMemo(() => recent.map((id) => toolById[id]).filter(Boolean), [recent])
  const activeCat = category === 'all' ? null : categoryById[category]

  return (
    <>
      <section className="hero">
        <span className="hero-kicker">Welcome to util.</span>
        <h1 className="hero-title">util<span className="accent">.</span></h1>
        <p className="hero-lede">Tools for everything.</p>
        <p className="hero-desc">
          A quiet, fast set of everyday calculators, converters, timers and randomizers.
          Everything runs right here in your browser.
        </p>

        <form
          className="hero-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            if (results[0]) onOpen(results[0].id)
          }}
        >
          <Search size={19} />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search tools..."
            aria-label="Search tools"
            autoComplete="off"
            spellCheck={false}
          />
          {query ? (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => {
                onQuery('')
                searchRef.current?.focus()
              }}
            >
              <Close size={15} />
            </button>
          ) : (
            <kbd className="search-kbd">⌘K</kbd>
          )}
        </form>
      </section>

      {searching ? (
        <section className="section" aria-label="Search results">
          <div className="section-head">
            <h2>Search results</h2>
            <span className="count">{results.length} {results.length === 1 ? 'tool' : 'tools'}</span>
          </div>
          {results.length > 0 ? (
            <ToolGrid tools={results} favorites={favorites} onOpen={onOpen} onToggleFavorite={onToggleFavorite} />
          ) : (
            <div className="empty-state">
              <p>No tools match “{query}”.</p>
              <p className="footnote">Try a name or a category like “dice”, “calculator” or “convert”.</p>
              <button type="button" className="btn ghost sm" onClick={() => onQuery('')}>Clear search</button>
            </div>
          )}
        </section>
      ) : (
        <>
          <section className="section" aria-labelledby="favorites-heading">
            <div className="section-head">
              <h2 id="favorites-heading">Favorites</h2>
              {favTools.length > 0 && <span className="count">{favTools.length} pinned</span>}
            </div>
            {favTools.length > 0 ? (
              <ToolGrid tools={favTools} favorites={favorites} onOpen={onOpen} onToggleFavorite={onToggleFavorite} />
            ) : (
              <div className="fav-empty">
                <Star size={16} />
                <span>No favorites yet. Tap the star on any tool to keep it here.</span>
              </div>
            )}
          </section>

          {recentTools.length > 0 && (
            <section className="section" aria-labelledby="recent-heading">
              <div className="section-head">
                <h2 id="recent-heading">Recently used</h2>
                <span className="count">Latest first</span>
              </div>
              <ToolGrid tools={recentTools} favorites={favorites} onOpen={onOpen} onToggleFavorite={onToggleFavorite} />
            </section>
          )}

          <section className="section" aria-labelledby="quick-heading">
            <div className="section-head">
              <h2 id="quick-heading">{activeCat ? activeCat.name : 'Quick Access'}</h2>
              <span className="count">{list.length} {list.length === 1 ? 'tool' : 'tools'}</span>
            </div>

            <div className="cat-row" role="group" aria-label="Categories">
              <button
                type="button"
                className={`cat-chip ${category === 'all' ? 'on' : ''}`}
                aria-pressed={category === 'all'}
                onClick={() => onCategory('all')}
              >
                All
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`cat-chip ${category === c.id ? 'on' : ''}`}
                  aria-pressed={category === c.id}
                  onClick={() => onCategory(c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>
            {activeCat && <p className="cat-desc">{activeCat.description}</p>}

            <ToolGrid tools={list} favorites={favorites} onOpen={onOpen} onToggleFavorite={onToggleFavorite} />
          </section>

          <footer className="footer">
            <span>Everything runs in your browser. Favorites, history and settings stay on this device.</span>
            <span className="footer-keys"><kbd>⌘K</kbd> or <kbd>Ctrl K</kbd> to search</span>
          </footer>
        </>
      )}
    </>
  )
}
