import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { GeocodeCandidate } from '../../services/arcgisAdapter/types'

export interface SearchState {
  query: string
  results: GeocodeCandidate[]
  selectedResult: GeocodeCandidate | null
  status: 'idle' | 'searching' | 'succeeded' | 'failed'
}

const initialState: SearchState = {
  query: '',
  results: [],
  selectedResult: null,
  status: 'idle',
}

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.query = action.payload
    },
    searchStarted(state) {
      state.status = 'searching'
    },
    searchSucceeded(state, action: PayloadAction<GeocodeCandidate[]>) {
      state.status = 'succeeded'
      state.results = action.payload
    },
    searchFailed(state) {
      state.status = 'failed'
      state.results = []
    },
    selectSearchResult(state, action: PayloadAction<GeocodeCandidate | null>) {
      state.selectedResult = action.payload
    },
    clearSearch(state) {
      state.query = ''
      state.results = []
      state.selectedResult = null
      state.status = 'idle'
    },
  },
})

export const {
  setSearchQuery,
  searchStarted,
  searchSucceeded,
  searchFailed,
  selectSearchResult,
  clearSearch,
} = searchSlice.actions
export default searchSlice.reducer
