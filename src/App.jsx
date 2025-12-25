// src/App.jsx
import { useState } from 'react'

import IntroPage from './modes/IntroPage'
import ConsoleMode from './modes/ConsoleMode'
import DashboardMode from './modes/DashboardMode'

export default function App() {
  const [mode, setMode] = useState('intro') // 'intro' | 'terminal' | 'dashboard'

  if (mode === 'intro') {
    return (
      <IntroPage
        onDone={() => setMode('terminal')}
        onDashboard={() => setMode('dashboard')}
      />
    )
  }

  if (mode === 'dashboard') {
    return <DashboardMode onBack={() => setMode('terminal')} />
  }

  return (
    <ConsoleMode
      onOpenDashboard={() => setMode('dashboard')}
      onHome={() => setMode('intro')}
    />
  )
}
