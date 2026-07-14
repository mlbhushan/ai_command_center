export default function CommandCenterButton({ count, highSeverity, onClick }) {
  return (
    <button className="cc-trigger" onClick={onClick} title="Open AI Command Center">
      <img src="https://img.icons8.com/material-outlined/24/bard--v2.png" alt="AI Icon" className="cc-ai-icon" />
      <span className="cc-trigger-label">AI Command Center</span>
      {count > 0 && (
        <span className="cc-trigger-badge-pill">{count}</span>
      )}
      {count > 0 && highSeverity && (
        <span className="cc-trigger-dot" />
      )}
    </button>
  )
}
