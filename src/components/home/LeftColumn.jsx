import { useState } from 'react'
import {
  resourceCounters,
  roleChips,
  technicians,
  trackerSegments,
  trackerRows,
} from '../../data/opsflo.js'

function Field({ label, value }) {
  return (
    <div className="of-field">
      <label className="f-label">{label}</label>
      <div className="of-fakeselect">
        <span>{value}</span>
        <i className="bx bx-chevron-down" />
      </div>
    </div>
  )
}

function CounterGroup({ icon, values }) {
  const tones = ['dark', 'primary', 'danger']
  return (
    <div className="of-counter-group">
      <span className="of-counter-icon">
        <i className={`bx ${icon}`} />
      </span>
      {values.map((v, i) => (
        <span key={i} className={`of-counter of-counter-${tones[i]}`}>
          {v}
        </span>
      ))}
    </div>
  )
}

const statusColor = {
  success: 'var(--f-success)',
  warning: 'var(--f-warning)',
  muted: '#c4c8cd',
  dark: '#5b6b7f',
  pink: '#f5a6b0',
}

function TechCard({ name, role, status }) {
  return (
    <div className="of-tech">
      <span className="of-tech-avatar">
        <i className="bx bxs-hard-hat" />
        <span
          className="of-tech-status"
          style={{ background: statusColor[status] }}
        />
      </span>
      <div className="of-tech-meta">
        <span className="of-tech-name">{name}</span>
        <span className="of-tech-role">{role}</span>
      </div>
    </div>
  )
}

export default function LeftColumn() {
  const [tab, setTab] = useState('Tracker')
  const [activeRole, setActiveRole] = useState('ALL')

  return (
    <div className="of-left">
      {/* Filters */}
      <div className="f-card of-card-pad of-filters">
        <Field label="Availability" value="Available" />
        <Field label="Facility" value="Dallas Operations, Newark Op..." />
        <Field label="Sort" value="Alphabetical" />
      </div>

      {/* Date + counters */}
      <div className="f-card of-card-pad of-people-card">
        <div className="of-datenav">
          <button className="of-round-btn">
            <i className="bx bx-chevron-left" />
          </button>
          <span className="of-datenav-label">July 14, 26</span>
          <button className="of-round-btn">
            <i className="bx bx-chevron-right" />
          </button>
        </div>

        <div className="of-counters">
          {resourceCounters.map((c, i) => (
            <CounterGroup key={i} {...c} />
          ))}
        </div>

        <div className="of-role-chips">
          {roleChips.map((r) => (
            <button
              key={r}
              className={`of-chip ${activeRole === r ? 'active' : ''}`}
              onClick={() => setActiveRole(r)}
            >
              {r}
            </button>
          ))}
          <button className="of-chip of-chip-arrow">
            <i className="bx bx-chevron-right" />
          </button>
        </div>

        <div className="of-tech-grid">
          {technicians.map((t) => (
            <TechCard key={t.name} {...t} />
          ))}
        </div>
      </div>

      {/* Tracker */}
      <div className="f-card of-card-pad of-tracker-card">
        <div className="of-tracker-tabs">
          {['Tracker', 'Activity Map', 'Resource Map'].map((t) => (
            <button
              key={t}
              className={`of-tracker-tab ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="of-progress">
          {trackerSegments.map((s, i) => (
            <span
              key={i}
              className="of-progress-seg"
              style={{
                width: `${s.pct}%`,
                background: s.color,
                color: s.dark ? '#fff' : 'var(--f-body-color)',
              }}
            >
              {s.label}
            </span>
          ))}
        </div>

        <div className="of-tracker-scroll">
          <table className="of-tracker-table">
          <thead>
            <tr>
              <th>Vehicle</th>
              <th>Trip</th>
              <th>ETD</th>
              <th>DEP</th>
              <th>ETA</th>
              <th>ARR</th>
              <th>Start</th>
            </tr>
          </thead>
          <tbody>
            {trackerRows.map((r) => (
              <tr key={r.vehicle}>
                <td>
                  <span
                    className="of-veh-dot"
                    style={{ background: statusColor[r.dot] }}
                  />
                  {r.vehicle}
                </td>
                <td>
                  {r.trip != null ? (
                    <span className="of-trip-bar">
                      <span
                        className="of-trip-fill"
                        style={{ width: `${r.trip}%` }}
                      />
                      <span className="of-trip-label">{r.trip}%</span>
                    </span>
                  ) : (
                    ''
                  )}
                </td>
                <td>{r.etd}</td>
                <td className={r.depRed ? 'text-danger' : ''}>{r.dep}</td>
                <td className={r.etaRed ? 'text-danger' : ''}>{r.eta}</td>
                <td>{r.arr}</td>
                <td>{r.start}</td>
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
