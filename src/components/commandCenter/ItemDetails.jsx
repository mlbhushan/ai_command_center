function money(n) {
  return '$' + n.toLocaleString('en-US')
}

function BudgetDetails({ d }) {
  const max = Math.max(d.budget, d.projectedActual)
  const over = d.projectedActual - d.budget
  return (
    <div className="cc-detail">
      <div className="cc-detail-bars">
        <div className="cc-bar-row">
          <span className="cc-bar-label">Budget</span>
          <span className="cc-bar-track">
            <span
              className="cc-bar-fill cc-bar-budget"
              style={{ width: `${(d.budget / max) * 100}%` }}
            />
          </span>
          <span className="cc-bar-val">{money(d.budget)}</span>
        </div>
        <div className="cc-bar-row">
          <span className="cc-bar-label">Projected</span>
          <span className="cc-bar-track">
            <span
              className="cc-bar-fill cc-bar-actual"
              style={{ width: `${(d.projectedActual / max) * 100}%` }}
            />
          </span>
          <span className="cc-bar-val text-danger">{money(d.projectedActual)}</span>
        </div>
      </div>
      <table className="cc-detail-table">
        <thead>
          <tr>
            <th>Line item</th>
            <th>Estimate</th>
            <th>Actual</th>
          </tr>
        </thead>
        <tbody>
          {d.breakdown.map((b) => (
            <tr key={b.label}>
              <td>{b.label}</td>
              <td>{money(b.est)}</td>
              <td className={b.actual > b.est ? 'text-danger' : ''}>
                {money(b.actual)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cc-detail-note">
        <i className="bx bx-trending-up" /> Projected overage of {money(over)}
      </div>
    </div>
  )
}

function ChecklistDetails({ d }) {
  return (
    <div className="cc-detail">
      <ul className="cc-checklist">
        {d.items.map((it) => (
          <li key={it.label} className={it.pass ? 'pass' : 'fail'}>
            <i className={`bx ${it.pass ? 'bx-check-circle' : 'bx-x-circle'}`} />
            <span>{it.label}</span>
            <span className="cc-check-tag">{it.pass ? 'Pass' : 'Fail'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function TimelineDetails({ d }) {
  return (
    <div className="cc-detail">
      <ul className="cc-timeline">
        {d.events.map((e, i) => (
          <li key={i} className={e.warn ? 'warn' : ''}>
            <span className="cc-timeline-dot" />
            <span className="cc-timeline-when">{e.when}</span>
            <span className="cc-timeline-what">{e.what}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function IdleDetails({ d }) {
  const cost = Math.round(d.crewSize * d.hourlyRate * d.idleHours)
  return (
    <div className="cc-detail">
      <div className="cc-idle-grid">
        <div>
          <span className="cc-idle-num">{d.crewSize}</span>
          <span className="cc-idle-lbl">Crew size</span>
        </div>
        <div>
          <span className="cc-idle-num">{d.idleHours}h</span>
          <span className="cc-idle-lbl">Idle so far</span>
        </div>
        <div>
          <span className="cc-idle-num">${d.hourlyRate}</span>
          <span className="cc-idle-lbl">Rate / hr</span>
        </div>
        <div>
          <span className="cc-idle-num text-danger">
            ${cost.toLocaleString('en-US')}
          </span>
          <span className="cc-idle-lbl">Idle cost</span>
        </div>
      </div>
      <div className="cc-detail-note">
        <i className="bx bx-block" /> Blocker: {d.blocker}
      </div>
    </div>
  )
}

function SafetyDetails({ d }) {
  return (
    <div className="cc-detail">
      <div className="cc-safety-grid">
        <div className="cc-safety-row">
          <span className="cc-safety-lbl">Permit</span>
          <span className="cc-safety-val">{d.permit}</span>
        </div>
        <div className="cc-safety-row">
          <span className="cc-safety-lbl">Status</span>
          <span className="cc-safety-val text-danger">{d.status}</span>
        </div>
        <div className="cc-safety-row">
          <span className="cc-safety-lbl">Location</span>
          <span className="cc-safety-val">{d.location}</span>
        </div>
        <div className="cc-safety-row">
          <span className="cc-safety-lbl">Exposure</span>
          <span className="cc-safety-val text-danger">{d.exposure}</span>
        </div>
      </div>
      {d.items?.length > 0 && (
        <ul className="cc-checklist">
          {d.items.map((it) => (
            <li key={it.label} className={it.pass ? 'pass' : 'fail'}>
              <i className={`bx ${it.pass ? 'bx-check-circle' : 'bx-x-circle'}`} />
              <span>{it.label}</span>
              <span className="cc-check-tag">{it.pass ? 'OK' : 'Breach'}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function ItemDetails({ details }) {
  switch (details.type) {
    case 'budget':
      return <BudgetDetails d={details} />
    case 'checklist':
      return <ChecklistDetails d={details} />
    case 'timeline':
      return <TimelineDetails d={details} />
    case 'idle':
      return <IdleDetails d={details} />
    case 'safety':
      return <SafetyDetails d={details} />
    default:
      return null
  }
}
