import { useEffect } from 'react'
import { useGetBasemapsQuery } from '../services/basemapApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectBasemap } from '../features/basemap/basemapSlice'
import type { BasemapDescriptor } from '../services/arcgisAdapter/types'

export function BasemapPicker() {
  const dispatch = useAppDispatch()
  const selectedId = useAppSelector((s) => s.basemap.selectedBasemapId)
  const { data, isLoading, error } = useGetBasemapsQuery()

  useEffect(() => {
    if (!selectedId && data?.defaultBasemapId) {
      dispatch(selectBasemap(data.defaultBasemapId))
    } else if (!selectedId && data?.basemaps?.[0]) {
      dispatch(selectBasemap(data.basemaps[0].id))
    }
  }, [data, selectedId, dispatch])

  if (isLoading) return <p className="muted">Loading basemaps…</p>
  if (error) return <p className="error-text">Failed to load basemaps</p>

  return (
    <section className="panel">
      <h2>Basemap</h2>
      <ul className="option-list">
        {data?.basemaps.map((basemap: BasemapDescriptor) => (
          <li key={basemap.id}>
            <label className="option-item">
              <input
                type="radio"
                name="basemap"
                checked={selectedId === basemap.id}
                onChange={() => dispatch(selectBasemap(basemap.id))}
              />
              <span>{basemap.title}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}
