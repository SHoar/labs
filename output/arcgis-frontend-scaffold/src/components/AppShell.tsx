import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { MapCanvas } from './MapCanvas'
import type MapView from '@arcgis/core/views/MapView'

export function AppShell() {
  const [view, setView] = useState<MapView | null>(null)

  return (
    <div className="app-shell">
      <Sidebar view={view} />
      <main className="main-content">
        <MapCanvas onViewReady={setView} />
      </main>
    </div>
  )
}
