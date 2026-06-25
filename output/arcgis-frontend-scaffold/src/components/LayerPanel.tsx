import { useEffect } from 'react'
import { useGetLayersQuery } from '../services/layersApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { setVisibleLayers, toggleLayer } from '../features/layers/layersSlice'
import type { LayerDescriptor } from '../services/arcgisAdapter/types'

export function LayerPanel() {
  const dispatch = useAppDispatch()
  const visibleIds = useAppSelector((s) => s.layers.visibleLayerIds)
  const { data, isLoading, error } = useGetLayersQuery()

  useEffect(() => {
    if (data?.layers && visibleIds.length === 0) {
      const defaults = data.layers
        .filter((l: LayerDescriptor) => l.defaultVisible)
        .map((l: LayerDescriptor) => l.id)
      if (defaults.length) dispatch(setVisibleLayers(defaults))
    }
  }, [data, visibleIds.length, dispatch])

  if (isLoading) return <p className="muted">Loading layers…</p>
  if (error) return <p className="error-text">Failed to load layers</p>

  const grouped = (data?.layers ?? []).reduce<Record<string, LayerDescriptor[]>>(
    (acc, layer) => {
      const group = layer.group ?? 'Operational'
      acc[group] = acc[group] ?? []
      acc[group].push(layer)
      return acc
    },
    {},
  )

  return (
    <section className="panel">
      <h2>Layers</h2>
      {Object.entries(grouped).map(([group, layers]) => (
        <div key={group} className="layer-group">
          <h3>{group}</h3>
          <ul className="option-list">
            {layers.map((layer) => (
              <li key={layer.id}>
                <label className="option-item">
                  <input
                    type="checkbox"
                    checked={visibleIds.includes(layer.id)}
                    onChange={() => dispatch(toggleLayer(layer.id))}
                  />
                  <span>{layer.title}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
