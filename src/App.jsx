import { useState } from 'react'
import './styles/opsflo.css'
import './styles/commandcenter.css'
import TopBar from './components/home/TopBar.jsx'
import NavMenu from './components/home/NavMenu.jsx'
import LeftColumn from './components/home/LeftColumn.jsx'
import RightColumn from './components/home/RightColumn.jsx'
import CommandCenterDrawer from './components/commandCenter/CommandCenterDrawer.jsx'
import { seedItems } from './data/commandCenter.js'

export default function App() {
  const [ccOpen, setCcOpen] = useState(false)
  const attentionCount = seedItems.length
  const highSeverity = seedItems.some((i) => i.severity === 'high')

  return (
    <div className="of-app">
      <TopBar
        attentionCount={attentionCount}
        highSeverity={highSeverity}
        onOpen={() => setCcOpen(true)}
      />
      <NavMenu />

      <main className="of-main">
        <LeftColumn />
        <RightColumn />
      </main>

      {/* Floating settings gear (as in the OpsFlo screenshot) */}
      <button className="of-fab" title="Settings">
        <i className="bx bx-cog" />
      </button>

      <CommandCenterDrawer open={ccOpen} onClose={() => setCcOpen(false)} />
    </div>
  )
}
