import { navItems } from '../../data/opsflo.js'

const iconFor = {
  Operations: 'bx-pulse',
  Ticketing: 'bx-id-card',
  Accounting: 'bx-dollar-circle',
  Maintenance: 'bx-wrench',
  Reports: 'bx-grid-alt',
  Safety: 'bx-grid-alt',
  Training: 'bx-shape-triangle',
  Documents: 'bx-file',
  'Resource Setup': 'bx-cog',
}

export default function NavMenu() {
  return (
    <nav className="of-nav">
      <button className="of-nav-arrow">
        <i className="bx bx-chevron-left" />
      </button>
      <ul className="of-nav-list">
        {navItems.map((item) => (
          <li key={item} className="of-nav-item">
            <i className={`bx ${iconFor[item] || 'bx-circle'}`} />
            <span>{item}</span>
            <i className="bx bx-chevron-down of-nav-caret" />
          </li>
        ))}
      </ul>
      <button className="of-nav-arrow of-nav-more">
        <i className="bx bx-dots-horizontal-rounded" />
      </button>
      <button className="of-nav-arrow">
        <i className="bx bx-chevron-right" />
      </button>
    </nav>
  )
}
