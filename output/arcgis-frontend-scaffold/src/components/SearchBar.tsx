import { useCallback } from 'react'
import { useLazyGeocodeQuery } from '../services/geocodingApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  setSearchQuery,
  searchStarted,
  searchSucceeded,
  searchFailed,
  selectSearchResult,
  clearSearch,
} from '../features/search/searchSlice'
import { goToLocation } from '../features/map/mapSlice'

export function SearchBar() {
  const dispatch = useAppDispatch()
  const { query, results, status } = useAppSelector((s) => s.search)
  const [triggerGeocode] = useLazyGeocodeQuery()

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return
    dispatch(searchStarted())
    try {
      const response = await triggerGeocode(query).unwrap()
      dispatch(searchSucceeded(response.candidates ?? []))
    } catch {
      dispatch(searchFailed())
    }
  }, [query, dispatch, triggerGeocode])

  const handleSelect = (index: number) => {
    const candidate = results[index]
    if (!candidate) return
    dispatch(selectSearchResult(candidate))
    dispatch(
      goToLocation({
        center: [candidate.location.x, candidate.location.y],
        zoom: 16,
      }),
    )
  }

  return (
    <section className="panel search-panel">
      <h2>Search</h2>
      <div className="search-row">
        <input
          type="search"
          placeholder="Address or place"
          value={query}
          onChange={(e) => dispatch(setSearchQuery(e.target.value))}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button type="button" className="btn btn-primary" onClick={handleSearch}>
          Search
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => dispatch(clearSearch())}>
          Clear
        </button>
      </div>
      {status === 'searching' && <p className="muted">Searching…</p>}
      {results.length > 0 && (
        <ul className="search-results">
          {results.map((candidate, i) => (
            <li key={`${candidate.address}-${i}`}>
              <button type="button" className="link-btn" onClick={() => handleSelect(i)}>
                {candidate.address}
                <span className="score">({Math.round(candidate.score)}%)</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
