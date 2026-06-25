import { useAppDispatch, useAppSelector } from '../store/hooks'
import { closeIdentifyPopup } from '../features/identify/identifySlice'

export function IdentifyPopup() {
  const dispatch = useAppDispatch()
  const { isOpen, results, screenPoint, status } = useAppSelector((s) => s.identify)

  if (!isOpen || !screenPoint) return null

  return (
    <div
      className="identify-popup"
      style={{ left: screenPoint.x + 12, top: screenPoint.y + 12 }}
    >
      <header>
        <strong>Identify</strong>
        <button type="button" className="icon-btn" onClick={() => dispatch(closeIdentifyPopup())}>
          ×
        </button>
      </header>
      {status === 'loading' && <p className="muted">Identifying…</p>}
      {status === 'succeeded' && results.length === 0 && (
        <p className="muted">No features found.</p>
      )}
      {results.map((result, i) => (
        <div key={`${result.layerId}-${i}`} className="identify-result">
          <h4>{result.layerTitle}</h4>
          <dl>
            {Object.entries(result.attributes).map(([key, value]) => (
              <div key={key} className="attr-row">
                <dt>{key}</dt>
                <dd>{String(value ?? '')}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
