import { useState } from 'react'
import { AuthPanel } from './AuthPanel'
import { BasemapPicker } from './BasemapPicker'
import { LayerPanel } from './LayerPanel'
import { SearchBar } from './SearchBar'
import { QueryPanel } from './QueryPanel'
import type MapView from '@arcgis/core/views/MapView'

interface SidebarProps {
  view: MapView | null
}

export function Sidebar({ view }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <header className="sidebar-header">
        <h1>ArcGIS Map</h1>
        <button
          type="button"
          className="icon-btn"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '»' : '«'}
        </button>
      </header>
      {!collapsed && (
        <div className="sidebar-content">
          <AuthPanel />
          <SearchBar />
          <BasemapPicker />
          <LayerPanel />
          <QueryPanel view={view} />
        </div>
      )}
    </aside>
  )
}
