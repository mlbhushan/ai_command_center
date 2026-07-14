import { useEffect, useState } from 'react'
import { categoryMeta } from '../../data/commandCenter.js'
import ItemDetails from './ItemDetails.jsx'

const severityMeta = {
  high: { label: 'High', tone: 'danger' },
  medium: { label: 'Medium', tone: 'warning' },
  low: { label: 'Low', tone: 'secondary' },
}

function money(n) {
  return '$' + n.toLocaleString('en-US')
}

export default function ItemCard({ item, view, rank, muted = false, onHandled, onToast }) {
  const cat = categoryMeta[item.category]
  const sev = severityMeta[item.severity]
  // Resolved (persona-merged) copy: why / chips / recommendation. Falls back to
  // the item's base framing if no view was passed.
  const v = view || item.base || {}
  // mode: default | confirm | executing | done
  const [mode, setMode] = useState('default')
  const [expanded, setExpanded] = useState(false)
  const [stepIdx, setStepIdx] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [customInstructions, setCustomInstructions] = useState('')

  const steps = item.execution.steps
  const busy = mode === 'confirm' || mode === 'executing'

  // Drive the scripted executing animation.
  useEffect(() => {
    if (mode !== 'executing') return
    setStepIdx(0)
    const timers = []
    steps.forEach((_, i) => {
      timers.push(setTimeout(() => setStepIdx(i + 1), (i + 1) * 850))
    })
    timers.push(
      setTimeout(() => {
        setMode('done')
        onToast(item.execution.toast)
      }, steps.length * 850 + 500)
    )
    return () => timers.forEach(clearTimeout)
  }, [mode]) // eslint-disable-line react-hooks/exhaustive-deps

  // After the "done" confirmation settles, move the item into "Handled today"
  // and let the parent decrement the total exposure + active count.
  useEffect(() => {
    if (mode !== 'done') return
    const t = setTimeout(() => removeWith('executed'), 2200)
    return () => clearTimeout(t)
  }, [mode]) // eslint-disable-line react-hooks/exhaustive-deps

  function removeWith(reason) {
    setLeaving(true)
    setTimeout(() => onHandled(item, reason), 380)
  }

  return (
    <div
      data-cc-id={muted ? undefined : item.id}
      className={`cc-card ${muted ? 'cc-card-muted' : ''} ${
        leaving ? 'cc-leaving' : ''
      } ${mode === 'done' ? 'cc-card-done' : ''} ${busy ? 'cc-card-busy' : ''}`}
    >
      {/* Header */}
      <div className="cc-card-top">
        <span
          className={`cc-cat-badge cc-badge-${
            mode === 'done' ? 'success' : cat.tone
          }`}
        >
          <i className={`bx ${mode === 'done' ? 'bx-check' : cat.icon}`} />
        </span>

        <div className="cc-card-headline">
          <div className="cc-cat-line">
            <span className={`cc-cat cc-cat-${cat.tone}`}>{cat.label}</span>
            {mode !== 'done' && (
              <span className={`cc-sev cc-sev-${sev.tone}`}>
                <span className="cc-sev-dot" />
                {sev.label}
              </span>
            )}
          </div>
          <div className="cc-title">
            {rank != null && <span className="cc-rank">#{rank}</span>}
            {item.title}
          </div>
        </div>

        <div className="cc-impact-wrap">
          <span className={`cc-impact ${mode === 'done' ? 'cc-impact-cleared' : ''}`}>
            {money(item.dollarImpact)}
          </span>
          <span className="cc-impact-sub">
            {mode === 'done' ? 'recovered' : 'at risk'}
          </span>
        </div>
      </div>

      {mode === 'done' ? (
        <div className="cc-done">
          <i className="bx bx-check-circle" />
          <span>{item.execution.result}</span>
        </div>
      ) : (
        <>
          <p className="cc-why">{v.whySurfaced}</p>

          {v.factorChips?.length > 0 && (
            <div className="cc-factors" aria-label="Why this ranked">
              {v.factorChips.map((chip) => (
                <span key={chip} className="cc-factor-chip">
                  {chip}
                </span>
              ))}
            </div>
          )}

          <div className="cc-reco">
            <span className="cc-reco-text">
              <span className="cc-reco-label">Recommended next step</span>
              {v.recommendation}
            </span>
          </div>

          {expanded && (
            <div className="cc-expand">
              <ItemDetails details={item.details} />
            </div>
          )}

          {/* Executing progress */}
          {mode === 'executing' && (
            <div className="cc-exec">
              {steps.map((s, i) => {
                const done = i < stepIdx
                const active = i === stepIdx
                return (
                  <div
                    key={i}
                    className={`cc-exec-step ${done ? 'done' : ''} ${
                      active ? 'active' : ''
                    }`}
                  >
                    {done ? (
                      <i className="bx bx-check" />
                    ) : active ? (
                      <span className="f-spin">
                        <i className="bx bx-loader-alt" />
                      </span>
                    ) : (
                      <span className="cc-exec-pending" />
                    )}
                    <span>{s}</span>
                  </div>
                )
              })}
            </div>
          )}

          {/* Confirm step */}
          {mode === 'confirm' && (
            <div className="cc-confirm">
              <p className="cc-confirm-msg">
                <i className="bx bx-info-circle" />
                {item.execution.confirmText}
              </p>
              <div className="cc-confirm-input-wrap">
                <label htmlFor={`agent-instructions-${item.id}`} className="f-label">
                  Tell the agent what to do
                </label>
                <textarea
                  id={`agent-instructions-${item.id}`}
                  className="f-input cc-confirm-input"
                  rows={2}
                  placeholder="Type custom instructions for the agent (optional)..."
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                />
              </div>
              <div className="cc-confirm-actions">
                <button
                  className="f-btn f-btn-primary f-btn-sm"
                  onClick={() => setMode('executing')}
                >
                  <i className="bx bx-check" /> Confirm
                </button>
                <button
                  className="f-btn f-btn-light f-btn-sm"
                  onClick={() => {
                    setCustomInstructions('')
                    setMode('default')
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Footer actions */}
          {mode === 'default' && (
            <div className="cc-actions">
              <button
                className="f-btn f-btn-primary f-btn-sm cc-exec-btn"
                onClick={() => setMode('confirm')}
              >
                <img src="https://img.icons8.com/material-outlined/24/bard--v2.png" alt="AI Icon" className="cc-ai-icon" /> Execute with agent
              </button>
              <button
                className="f-btn f-btn-light f-btn-sm"
                onClick={() => setExpanded((v) => !v)}
              >
                {expanded ? 'Hide details' : 'View details'}
              </button>
              <div className="cc-overflow">
                <button
                  className="f-btn f-btn-light f-btn-sm cc-overflow-btn"
                  onClick={() => setMenuOpen((v) => !v)}
                  onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
                  aria-label="More actions"
                >
                  <i className="bx bx-dots-horizontal-rounded" />
                </button>
                {menuOpen && (
                  <div className="cc-menu">
                    <button onClick={() => removeWith('snoozed')}>
                      <i className="bx bx-time" /> Snooze until tomorrow
                    </button>
                    <button onClick={() => removeWith('dismissed')}>
                      <i className="bx bx-x" /> Dismiss as not relevant
                    </button>
                    <button onClick={() => setMenuOpen(false)}>
                      <i className="bx bx-user-plus" /> Assign to teammate
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
