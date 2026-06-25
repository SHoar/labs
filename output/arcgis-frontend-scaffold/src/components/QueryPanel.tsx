import { useState } from 'react'
import { useGetLayersQuery } from '../services/layersApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  setQueryLayer,
  setWhereClause,
  queryStarted,
  querySucceeded,
  queryFailed,
  clearQueryResults,
} from '../features/query/querySlice'
import { useLayerQuery } from '../map/hooks'
import type { LayerDescriptor } from '../services/arcgisAdapter/types'
import type MapView from '@arcgis/core/views/MapView'

interface QueryPanelProps {
  view: MapView | null
}

export function QueryPanel({ view }: QueryPanelProps) {
  const dispatch = useAppDispatch()
  const { layerId, whereClause, results, status, error } = useAppSelector((s) => s.query)
  const { data } = useGetLayersQuery()
  const { runQuery } = useLayerQuery(view)
  const [localWhere, setLocalWhere] = useState(whereClause)

  const queryableLayers = (data?.layers ?? []).filter(
    (l: LayerDescriptor) => l.queryable !== false,
  )

  const handleRun = async () => {
    if (!layerId) return
    dispatch(setWhereClause(localWhere))
    dispatch(queryStarted())
    try {
      const rows = await runQuery(layerId, localWhere)
      dispatch(querySucceeded(rows))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Query failed'
      dispatch(queryFailed(message))
    }
  }

  return (
    <section className="panel query-panel">
      <h2>Attribute Query</h2>
      <label>
        Layer
        <select
          value={layerId ?? ''}
          onChange={(e) => dispatch(setQueryLayer(e.target.value || null))}
        >
          <option value="">Select layer…</option>
          {queryableLayers.map((layer: LayerDescriptor) => (
            <option key={layer.id} value={layer.id}>
              {layer.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        WHERE clause
        <input
          type="text"
          value={localWhere}
          onChange={(e) => setLocalWhere(e.target.value)}
          placeholder="1=1"
        />
      </label>
      <div className="button-row">
        <button type="button" className="btn btn-primary" onClick={handleRun} disabled={!layerId}>
          Run query
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => dispatch(clearQueryResults())}>
          Clear
        </button>
      </div>
      {status === 'loading' && <p className="muted">Querying…</p>}
      {error && <p className="error-text">{error}</p>}
      {results.length > 0 && (
        <div className="query-results">
          <p className="muted">{results.length} feature(s)</p>
          <table>
            <thead>
              <tr>
                {Object.keys(results[0].attributes).slice(0, 5).map((key) => (
                  <th key={key}>{key}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.slice(0, 50).map((row, i) => (
                <tr key={row.objectId ?? i}>
                  {Object.keys(results[0].attributes)
                    .slice(0, 5)
                    .map((key) => (
                      <td key={key}>{String(row.attributes[key] ?? '')}</td>
                    ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
