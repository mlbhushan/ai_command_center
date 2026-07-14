import { useState } from 'react'
import {
  jobs,
  rightToolbarFilters,
  rightToolbarFilters2,
} from '../../data/opsflo.js'

function MiniField({ label, value }) {
  return (
    <div className="of-minifield">
      <label className="f-label">{label}</label>
      <div className="of-fakeselect of-fakeselect-sm">
        <span>{value}</span>
        <i className="bx bx-chevron-down" />
      </div>
    </div>
  )
}

function Assignment({ a }) {
  return (
    <div className="of-assign">
      {a.starred && <i className="bx bxs-star of-star" />}
      <input type="checkbox" className="of-check" />
      <div className="of-assign-main">
        <span className="of-assign-task">{a.task}</span>
        <span className="of-assign-shift">{a.shift}</span>
        {a.pill && (
          <span className={`f-badge f-badge-light-${a.pill.tone} of-dep-pill`}>
            {a.pill.text}
          </span>
        )}
      </div>
      <div className="of-assign-people">
        <div className="of-assign-person">
          <span className="of-assign-avatar">
            <i className="bx bxs-hard-hat" />
          </span>
          <div className="of-assign-person-meta">
            <span className="of-assign-name">{a.tech.name}</span>
            <span className="of-assign-role">{a.tech.role}</span>
          </div>
        </div>
        {a.truck && (
          <div className="of-assign-person">
            <span className="of-assign-avatar of-assign-avatar-truck">
              <i className="bx bxs-truck" />
            </span>
            <div className="of-assign-person-meta">
              <span className="of-assign-name">{a.truck.id}</span>
              <span className="of-assign-role">{a.truck.label}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function JobRow({ job }) {
  return (
    <div className="of-jobrow">
      <div className="of-job-detail f-card">
        <div className="of-job-actions">
          <i className="bx bx-message-rounded-dots" />
          <i className="bx bx-dots-vertical-rounded" />
        </div>
        <div className="of-job-id">{job.id}</div>
        <div className="of-job-service">{job.service}</div>
        <div className="of-job-parties">{job.parties}</div>
        <div className="of-job-well">{job.well}</div>
      </div>
      <div className="of-job-assignments">
        {job.assignments.map((a, i) => (
          <Assignment key={i} a={a} />
        ))}
      </div>
    </div>
  )
}

export default function RightColumn() {
  const [period, setPeriod] = useState('Today')

  return (
    <div className="of-right">
      {/* Toolbar */}
      <div className="of-toolbar f-card">
        <div className="of-toolbar-left">
          <div className="of-daterange">
            <button className="of-round-btn">
              <i className="bx bx-left-arrow-alt" />
            </button>
            <span className="of-daterange-box">July 14, 26</span>
            <span className="of-daterange-box">July 14, 26</span>
            <button className="of-round-btn">
              <i className="bx bx-right-arrow-alt" />
            </button>
          </div>

          <div className="of-toolbar-controls">
            <button className="of-pillbtn of-pill-success">
              <span className="of-sparkle">✦</span> Auto Assign
            </button>
            <button className="of-pillbtn of-pill-danger">
              <i className="bx bx-undo" /> Undo
            </button>
            <div className="of-period">
              {['Today', 'Tomorrow', 'Week', 'Month'].map((p) => (
                <button
                  key={p}
                  className={`of-period-btn ${period === p ? 'active' : ''}`}
                  onClick={() => setPeriod(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="of-toolbar-right">
          <div className="of-filter-grid">
            {[...rightToolbarFilters, ...rightToolbarFilters2].map((f) => (
              <MiniField key={f.label} {...f} />
            ))}
          </div>
          <button className="of-submit">Submit</button>
        </div>
      </div>

      {/* Board */}
      <div className="of-board f-card">
        <div className="of-board-head">
          <span>July 14, 2026</span>
          <span className="of-board-head-right">Field Service</span>
        </div>
        <div className="of-board-body f-scroll">
          {jobs.map((job) => (
            <JobRow key={job.id} job={job} />
          ))}
        </div>
      </div>

      {/* Bottom action bar */}
      <div className="of-actionbar f-card">
        <button className="of-linkbtn of-link-success">
          <i className="bx bx-plus-circle" /> Create <i className="bx bx-chevron-down" />
        </button>
        <button className="of-selected-btn">
          Selected <i className="bx bx-chevron-down" />
        </button>
        <button className="of-linkbtn of-link-primary">
          <i className="bx bx-send" /> Activate
        </button>
        <button className="of-linkbtn of-link-danger">
          <i className="bx bx-revision" /> Recall
        </button>
        <button className="of-linkbtn of-link-warning">
          <i className="bx bx-error" /> Warning
        </button>
        <button className="of-linkbtn">
          <i className="bx bx-list-check" /> Pick List
        </button>
        <button className="of-linkbtn">
          <i className="bx bx-detail" /> Summary
        </button>
      </div>
    </div>
  )
}
