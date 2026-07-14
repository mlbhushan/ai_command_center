import CommandCenterButton from '../commandCenter/CommandCenterButton.jsx'

export default function TopBar({ attentionCount, highSeverity, onOpen }) {
  return (
    <header className="of-topbar">
      <div className="of-brand">
        <img src="/OpsFloLogo.png" alt="OpsFlo" className="of-brand-logo" />
      </div>

      <div className="of-topbar-right">
        <CommandCenterButton
          count={attentionCount}
          highSeverity={highSeverity}
          onClick={onOpen}
        />
        <button className="of-icon-btn" title="Help">
          <i className="bx bx-info-circle" />
        </button>
        <button className="of-icon-btn" title="Theme">
          <i className="bx bx-sun" />
        </button>
        <button className="of-icon-btn" title="Apps">
          <i className="bx bx-grid-alt" />
        </button>
        <button className="of-icon-btn" title="Notifications">
          <i className="bx bx-bell" />
          <span className="of-icon-dot" />
        </button>
        <div className="of-avatar-wrap" title="Vivek">
          <div className="of-avatar">
            <i className="bx bxs-user" />
          </div>
          <span className="of-avatar-status" />
        </div>
      </div>
    </header>
  )
}
