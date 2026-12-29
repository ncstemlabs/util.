import { useEffect, useMemo, useRef } from 'react'
import { CATEGORIES, TOOLS, categoryById, searchTools, toolById } from '../tools/registry.js'
import { isMac } from '../lib/platform.js'
import { Search, Close, Pin } from '../icons.jsx'
import ToolCard from './ToolCard.jsx'

// Height of the sticky top bar; the category row sticks right under it.
const STICKY_TOP = 54

function ToolGrid({ tools, pins, onOpen, onTogglePin, showCategory = false }) {
  return (
    <div className="grid">
      {tools.map((t, i) => (
        <ToolCard
          key={t.id}
          tool={t}
          index={i}
          isPinned={pins.includes(t.id)}
          showCategory={showCategory}
          onOpen={onOpen}
          onTogglePin={onTogglePin}
        />
      ))}
    </div>
  )
}

export default function Dashboard({
  query,
  onQuery,
  category,
  onCategory,
  pins,
  recent,
  onOpen,
  onTogglePin,
  onRestorePins,
  returnFocusId = null,
}) {
  const searchRef = useRef(null)
  const heroRef = useRef(null)
  const browseRef = useRef(null)
  const shownCategory = useRef(category)
  const searching = query.trim().length > 0
  const results = useMemo(() => searchTools(query), [query])
  const activeCat = category === 'all' ? null : categoryById[category] || null
  const groups = useMemo(
    () => CATEGORIES.map((c) => ({ category: c, tools: TOOLS.filter((t) => t.category === c.id) })),
    []
  )
  const list = useMemo(
    () => (activeCat ? groups.find((g) => g.category.id === activeCat.id)?.tools || [] : TOOLS),
    [activeCat, groups]
  )
  const tabs = useMemo(
    () => [
      { id: 'all', name: 'All', count: TOOLS.length },
      ...groups.map(({ category: c, tools }) => ({ id: c.id, name: c.name, count: tools.length })),
    ],
    [groups]
  )
  const pinnedTools = useMemo(() => pins.map((id) => toolById[id]).filter(Boolean), [pins])
  const recentTools = useMemo(() => recent.map((id) => toolById[id]).filter(Boolean), [recent])

  // Coming back from a tool: put focus on the card that opened it, so keyboard
  // and screen reader users continue where they left off.
  useEffect(() => {
    if (!returnFocusId) return
    const card = document.querySelector(`.tile-main[data-tool="${returnFocusId}"]`)
    if (card) card.focus({ preventScroll: true })
  }, [returnFocusId])

  // The category row scrolls sideways on phones. Keep a chip in view when it
  // gets focus or becomes the active tab.
  const revealChip = (chip) => {
    const row = browseRef.current
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return
    const left = chip.offsetLeft
    const right = left + chip.offsetWidth
    if (left < row.scrollLeft) row.scrollLeft = Math.max(0, left - 12)
    else if (right > row.scrollLeft + row.clientWidth) row.scrollLeft = right - row.clientWidth + 12
  }

  useEffect(() => {
    const row = browseRef.current
    if (!row) return
    revealChip(row.querySelector('.cat-chip.on'))
    if (shownCategory.current === category) return
    shownCategory.current = category
    // A tab swaps everything below the sticky row. If the row was stuck to the
    // top, keep it there so the new list starts right under it, not at its end.
    // The hero scrolls normally, so its bottom edge gives the row's fixed spot.
    const hero = heroRef.current
    const rowTop = hero ? hero.getBoundingClientRect().bottom + window.scrollY : 0
    if (hero && window.scrollY > rowTop - STICKY_TOP) window.scrollTo(0, rowTop - STICKY_TOP)
  }, [category])

  // When a tool is unpinned from the Pinned section its card disappears, so
  // move focus to the next pinned card (or to the restore button) instead of
  // dropping it back to the top of the page.
  const pinnedGridRef = useRef(null)
  const restoreRef = useRef(null)
  const pinFocusIndex = useRef(null)
  const lastPinToggle = useRef(0)
  const togglePinned = (id) => {
    // A card that leaves this grid moves the next card under the pointer, so
    // swallow fast repeat clicks/taps (double-click, double-tap, held Enter).
    const now = Date.now()
    if (now - lastPinToggle.current < 350) return
    lastPinToggle.current = now
    if (pins.includes(id)) pinFocusIndex.current = pinnedTools.findIndex((t) => t.id === id)
    onTogglePin(id)
  }
  const restorePins = () => {
    pinFocusIndex.current = 0
    onRestorePins()
  }
  useEffect(() => {
    if (pinFocusIndex.current == null) return
    const index = pinFocusIndex.current
    pinFocusIndex.current = null
    const buttons = pinnedGridRef.current ? pinnedGridRef.current.querySelectorAll('.tile .pin-btn') : []
    const target = buttons.length ? buttons[Math.min(index, buttons.length - 1)] : restoreRef.current
    target?.focus()
  }, [pinnedTools])

  return (
    <div className="dash">
      <section className="hero" ref={heroRef}>
        <h1 className="hero-title">util<span className="accent">.</span></h1>
        <p className="hero-lede">Tools for everything.</p>
        <p className="hero-desc">
          Everyday calculators, converters, timers and randomizers. Pick a tool from Pinned, browse by category, or
          search. Everything runs in your browser.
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
            <kbd className="search-kbd">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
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
            <ToolGrid tools={results} pins={pins} onOpen={onOpen} onTogglePin={onTogglePin} showCategory />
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
          <div className="browse-row" ref={browseRef} role="group" aria-label="Browse by category">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`cat-chip ${category === tab.id ? 'on' : ''}`}
                aria-pressed={category === tab.id}
                onClick={() => onCategory(tab.id)}
                onFocus={(e) => revealChip(e.currentTarget)}
              >
                {tab.name} <span className="cat-n">{tab.count}</span>
              </button>
            ))}
          </div>

          {activeCat ? (
            <section className="section" aria-labelledby="category-heading">
              <div className="section-head">
                <h2 id="category-heading">{activeCat.name}</h2>
                <span className="count">{list.length} {list.length === 1 ? 'tool' : 'tools'}</span>
              </div>
              <p className="cat-desc">{activeCat.description}</p>
              <ToolGrid tools={list} pins={pins} onOpen={onOpen} onTogglePin={onTogglePin} />
            </section>
          ) : (
            <>
              <section className="section" aria-labelledby="pinned-heading">
                <div className="section-head">
                  <h2 id="pinned-heading">Pinned</h2>
                  <span className="count">{pinnedTools.length} of {TOOLS.length} tools</span>
                </div>
                <p className="section-note">
                  The everyday tools, kept at the top. Use the Pin button on any tool to add or remove it.
                </p>
                {pinnedTools.length > 0 ? (
                  <div ref={pinnedGridRef}>
                    <ToolGrid tools={pinnedTools} pins={pins} onOpen={onOpen} onTogglePin={togglePinned} showCategory />
                  </div>
                ) : (
                  <div className="empty-state">
                    <Pin size={20} />
                    <p>No pinned tools</p>
                    <p className="footnote">Pin any tool below to keep it at the top of this page.</p>
                    <button type="button" className="btn ghost sm" onClick={restorePins} ref={restoreRef}>Restore default pins</button>
                  </div>
                )}
              </section>

              {recentTools.length > 0 && (
                <section className="section" aria-labelledby="recent-heading">
                  <div className="section-head">
                    <h2 id="recent-heading">Recently used</h2>
                    <span className="count">Latest first</span>
                  </div>
                  <ToolGrid tools={recentTools} pins={pins} onOpen={onOpen} onTogglePin={onTogglePin} showCategory />
                </section>
              )}

              <section className="section" aria-labelledby="all-heading">
                <div className="section-head">
                  <h2 id="all-heading">All tools</h2>
                  <span className="count">{TOOLS.length} tools</span>
                </div>

                {groups.map(({ category: c, tools }) => (
                  <div className="cat-block" key={c.id}>
                    <div className="cat-block-head">
                      <h3>{c.name}</h3>
                      <span className="count">{tools.length} {tools.length === 1 ? 'tool' : 'tools'}</span>
                    </div>
                    <p className="cat-desc">{c.description}</p>
                    <ToolGrid tools={tools} pins={pins} onOpen={onOpen} onTogglePin={onTogglePin} />
                  </div>
                ))}
              </section>
            </>
          )}

          <footer className="footer">
            <span>Everything runs in your browser. Pinned tools, history and settings stay on this device.</span>
            <span className="footer-keys"><kbd>⌘K</kbd> or <kbd>Ctrl K</kbd> to search</span>
          </footer>
        </>
      )}
    </div>
  )
}
