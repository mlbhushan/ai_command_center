import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  seedItems,
  seedHandled,
  filterChips,
  categoryMeta,
  personas,
  personaOrder,
  defaultPersona,
} from '../../data/commandCenter.js'
import { buildPersonaView } from '../../data/scoring.js'
import ItemCard from './ItemCard.jsx'

function money(n) {
  return '$' + n.toLocaleString('en-US')
}

// Tween an integer toward `target` so the summary numbers count up/down when the
// persona lens changes (RAF-driven, cubic ease-out). Animates from the currently
// displayed value, so a switch mid-tween stays smooth.
function useAnimatedNumber(target, duration = 550) {
  const [val, setVal] = useState(target)
  const valRef = useRef(target)
  valRef.current = val
  useEffect(() => {
    const from = valRef.current
    if (from === target) return
    let raf
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setVal(Math.round(from + (target - from) * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return val
}

// FLIP reorder: animate cards sliding to their new positions whenever the list
// order changes (persona switch, filter, or an item being handled). Measures
// each card before/after the commit and plays the delta with the Web Animations
// API so no inline styles are left behind.
function useReorderFlip(ref, deps) {
  const prev = useRef(new Map())
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const nodes = Array.from(el.querySelectorAll('[data-cc-id]'))
    const next = new Map()
    for (const n of nodes) next.set(n.getAttribute('data-cc-id'), n.getBoundingClientRect())
    if (prev.current.size) {
      for (const n of nodes) {
        const id = n.getAttribute('data-cc-id')
        const p = prev.current.get(id)
        const r = next.get(id)
        if (!p) continue
        const dx = p.left - r.left
        const dy = p.top - r.top
        if ((Math.abs(dx) > 1 || Math.abs(dy) > 1) && typeof n.animate === 'function') {
          n.animate(
            [
              { transform: `translate(${dx}px, ${dy}px)` },
              { transform: 'translate(0, 0)' },
            ],
            { duration: 420, easing: 'cubic-bezier(.2,.75,.3,1)' }
          )
        }
      }
    }
    prev.current = next
  }, deps)
}

function timeGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

function SkeletonCard() {
  return (
    <div className="cc-card cc-skeleton">
      <div className="cc-sk-line cc-sk-1" />
      <div className="cc-sk-line cc-sk-2" />
      <div className="cc-sk-line cc-sk-3" />
      <div className="cc-sk-line cc-sk-4" />
    </div>
  )
}

export default function CommandCenterDrawer({ open, onClose }) {
  const [items, setItems] = useState(seedItems)
  const [handled, setHandled] = useState(seedHandled)
  const [filter, setFilter] = useState('all')
  const [persona, setPersona] = useState(defaultPersona)
  const [personaMenuOpen, setPersonaMenuOpen] = useState(false)
  const [alsoOpen, setAlsoOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [wide, setWide] = useState(false)
  const scrimRef = useRef(null)
  const listRef = useRef(null)
  const toastTimer = useRef(null)

  // Animate card reorders (persona re-rank, filtering, handling).
  useReorderFlip(listRef, [persona, filter, items])

  // Focus trap + Esc + scroll lock
  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
      // Dev-only reset: Shift+R restores the demo
      if (e.shiftKey && (e.key === 'R' || e.key === 'r')) resetDemo()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // Hybrid persona resolution (§9B): score + relevance-filter + reframe against
  // the ONE shared item pool. `primary` is the focus list; `alsoFlagged` holds
  // below-threshold items (surfaced, not hidden). Both carry resolved views.
  const { primary, alsoFlagged } = useMemo(
    () => buildPersonaView(items, persona, personas),
    [items, persona]
  )
  const rankOf = useMemo(() => {
    const m = new Map()
    primary.forEach((e, idx) => m.set(e.item.id, idx + 1))
    return m
  }, [primary])

  // Category filter applies to both sections; rank numbering stays from `primary`.
  const matchesFilter = (e) => filter === 'all' || e.item.category === filter
  const visiblePrimary = useMemo(() => primary.filter(matchesFilter), [primary, filter])
  const visibleFlagged = useMemo(() => alsoFlagged.filter(matchesFilter), [alsoFlagged, filter])

  // Summary bar is derived from the INCLUDED (primary) items only, so count,
  // "N high," and exposure change with the persona.
  const includedItems = useMemo(() => primary.map((e) => e.item), [primary])
  const exposure = useMemo(
    () => includedItems.reduce((s, i) => s + i.dollarImpact, 0),
    [includedItems]
  )
  const itemCount = includedItems.length
  const highCount = useMemo(
    () => includedItems.filter((i) => i.severity === 'high').length,
    [includedItems]
  )

  // Animated (count up/down) versions for the summary bar.
  const animExposure = useAnimatedNumber(exposure)
  const animItems = useAnimatedNumber(itemCount)
  const animHigh = useAnimatedNumber(highCount)

  function showToast(msg) {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 3200)
  }

  function handleHandled(item, reason) {
    setItems((prev) => prev.filter((i) => i.id !== item.id))
    if (reason === 'executed') {
      setHandled((prev) => [
        { id: item.id, title: item.title, dollarImpact: item.dollarImpact, result: item.execution.result },
        ...prev,
      ])
    } else if (reason === 'snoozed') {
      showToast(`Snoozed. ${item.title} returns tomorrow`)
    } else if (reason === 'dismissed') {
      showToast(`Dismissed ${item.title}`)
    }
  }

  function resetDemo() {
    setLoading(true)
    setItems(seedItems)
    setHandled(seedHandled)
    setFilter('all')
    setPersona(defaultPersona)
    setAlsoOpen(false)
    setTimeout(() => setLoading(false), 500)
    showToast('Demo reset. All items restored')
  }

  function refresh() {
    setLoading(true)
    setTimeout(() => setLoading(false), 550)
  }

  // Chip counts reflect the active persona's primary (focus) items.
  const chipCounts = useMemo(() => {
    const c = { all: primary.length }
    for (const k of Object.keys(categoryMeta)) {
      c[k] = primary.filter((e) => e.item.category === k).length
    }
    return c
  }, [primary])

  return (
    <div className={`cc-root ${open ? 'open' : ''}`} aria-hidden={!open}>
      <div className="cc-scrim" ref={scrimRef} onClick={onClose} />

      <aside
        className={`cc-drawer ${wide ? 'cc-wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="AI Command Center"
      >
        {/* Header */}
        <div className="cc-header">
          <div className="cc-header-top">
            <div className="cc-header-title">
              <span className="cc-header-icon">
                <img src="https://img.icons8.com/material-outlined/24/bard--v2.png" alt="AI Icon" className="cc-ai-icon" />
              </span>
              <div>
                <h2>AI Command Center</h2>
                <span className="cc-header-sub">Powered by the OpsFlo agent</span>
              </div>
            </div>
            
            <div className="cc-header-actions">
              <button className="cc-icon-btn" onClick={refresh} title="Refresh">
                <i className="bx bx-sync" />
              </button>
              <button
                className="cc-icon-btn cc-expand-btn"
                onClick={() => setWide((v) => !v)}
                title={wide ? 'Collapse panel' : 'Expand panel'}
                aria-label={wide ? 'Collapse panel' : 'Expand panel'}
              >
                <i className={`bx ${wide ? 'bx-chevrons-right' : 'bx-chevrons-left'}`} />
              </button>
              <button className="cc-icon-btn" onClick={onClose} title="Close (Esc)">
                <i className="bx bx-chevron-right" />
              </button>
            </div>
          </div>

          <div className="cc-header-bottom-row">
            <p className="cc-greeting">
              {timeGreeting()}, {personas[persona].managerName}.{' '}
              {itemCount > 0 ? (
                <>
                  <strong>{animItems} things</strong> need your attention as{' '}
                  {personas[persona].label}.
                </>
              ) : items.length > 0 ? (
                <>Nothing in your focus right now - see what's flagged below.</>
              ) : (
                <>You're all caught up.</>
              )}
            </p>

            {/* Persona selector */}
            <div className="cc-lens">
              <button
                className="cc-lens-btn"
                onClick={() => setPersonaMenuOpen((v) => !v)}
                onBlur={() => setTimeout(() => setPersonaMenuOpen(false), 150)}
                aria-haspopup="listbox"
                aria-expanded={personaMenuOpen}
              >
                <i className="bx bx-user" />
                <span className="cc-lens-label-text">Persona:</span>
                <span className="cc-lens-name">{personas[persona].label}</span>
                <i className="bx bx-chevron-down cc-lens-caret" />
              </button>
              {personaMenuOpen && (
                <div className="cc-lens-menu" role="listbox">
                  {personaOrder.map((k) => (
                    <button
                      key={k}
                      role="option"
                      aria-selected={k === persona}
                      className={k === persona ? 'active' : ''}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setPersona(k)
                        setPersonaMenuOpen(false)
                      }}
                    >
                      <span className="cc-lens-opt">
                        <span className="cc-lens-opt-name">{personas[k].label}</span>
                        <span className="cc-lens-opt-tag">{personas[k].sub}</span>
                      </span>
                      {k === persona && <i className="bx bx-check" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky impact summary */}
        <div className="cc-summary">
          <div className="cc-summary-top">
            <div className="cc-exposure">
              <span className="cc-exposure-label">Total exposure today</span>
              <span className="cc-exposure-value">{money(animExposure)}</span>
            </div>
            <div className="cc-summary-stats">
              <span className="f-badge f-badge-light-secondary">
                {animItems} items
              </span>
              <span className="f-badge f-badge-light-danger">
                {animHigh} high
              </span>
            </div>
          </div>

          <div className="cc-chips">
            {filterChips.map((c) => (
              <button
                key={c.key}
                className={`cc-chip ${filter === c.key ? 'active' : ''}`}
                onClick={() => setFilter(c.key)}
              >
                {c.label}
                <span className="cc-chip-count">{chipCounts[c.key] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div ref={listRef} className={`cc-list f-scroll ${wide ? 'cc-list-grid' : ''}`}>
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : items.length === 0 ? (
            <div className="cc-empty">
              <div className="cc-empty-badge">
                <i className="bx bx-check" />
              </div>
              <h3>You're all caught up</h3>
              <p>Nothing needs you right now. Total exposure is $0.</p>
              {handled.length > 0 && (
                <span className="f-badge f-badge-light-success">
                  {handled.length} handled today
                </span>
              )}
            </div>
          ) : visiblePrimary.length === 0 && visibleFlagged.length === 0 ? (
            <div className="cc-empty cc-empty-sm">
              <i className="bx bx-filter-alt" />
              <p>No items in this category. Try another filter.</p>
            </div>
          ) : (
            <>
              {/* Primary focus list for the active persona */}
              {visiblePrimary.map((e) => (
                <ItemCard
                  key={e.item.id}
                  item={e.item}
                  view={e.view}
                  rank={rankOf.get(e.item.id)}
                  onHandled={handleHandled}
                  onToast={showToast}
                />
              ))}

              {/* Also flagged - below this persona's relevance threshold. Surfaced,
                  not hidden; collapsed and muted. */}
              {visibleFlagged.length > 0 && (
                <div className="cc-alsoflagged">
                  <button
                    className="cc-af-head"
                    onClick={() => setAlsoOpen((v) => !v)}
                    aria-expanded={alsoOpen}
                  >
                    <span className="cc-af-title">
                      <i className="bx bx-error-alt" /> Also flagged - not your focus
                    </span>
                    <span className="cc-af-count">{visibleFlagged.length}</span>
                    <i
                      className={`bx ${
                        alsoOpen ? 'bx-chevron-up' : 'bx-chevron-down'
                      } cc-af-caret`}
                    />
                  </button>
                  {alsoOpen && (
                    <div className="cc-af-list">
                      {visibleFlagged.map((e) => (
                        <ItemCard
                          key={e.item.id}
                          item={e.item}
                          view={e.view}
                          rank={null}
                          muted
                          onHandled={handleHandled}
                          onToast={showToast}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Handled today */}
          {!loading && handled.length > 0 && (
            <div className="cc-handled">
              <div className="cc-handled-head">
                <i className="bx bx-check-double" /> Handled today ({handled.length})
              </div>
              {handled.map((h) => (
                <div key={h.id} className="cc-handled-item">
                  <i className="bx bx-check-circle" />
                  <div>
                    <span className="cc-handled-title">{h.title}</span>
                    <span className="cc-handled-result">{h.result}</span>
                  </div>
                  <span className="cc-handled-amt">{money(h.dollarImpact)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer / reset hint */}
        <div className="cc-footer">
          <span className="cc-footer-hint">
            <i className="bx bx-bulb" /> Composite priority · {personas[persona].label} lens
          </span>
          <button className="cc-reset" onClick={resetDemo} title="Reset demo (Shift+R)">
            <i className="bx bx-reset" /> Reset demo
          </button>
        </div>

        {toast && (
          <div className="cc-toast">
            <i className="bx bx-check-circle" />
            {toast}
          </div>
        )}
      </aside>
    </div>
  )
}
