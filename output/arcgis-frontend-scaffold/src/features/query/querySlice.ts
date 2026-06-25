import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { QueryResultRow } from '../../services/arcgisAdapter/types'

export interface QueryState {
  layerId: string | null
  whereClause: string
  results: QueryResultRow[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: QueryState = {
  layerId: null,
  whereClause: '1=1',
  results: [],
  status: 'idle',
  error: null,
}

const querySlice = createSlice({
  name: 'query',
  initialState,
  reducers: {
    setQueryLayer(state, action: PayloadAction<string | null>) {
      state.layerId = action.payload
      state.results = []
      state.error = null
      state.status = 'idle'
    },
    setWhereClause(state, action: PayloadAction<string>) {
      state.whereClause = action.payload
    },
    queryStarted(state) {
      state.status = 'loading'
      state.error = null
    },
    querySucceeded(state, action: PayloadAction<QueryResultRow[]>) {
      state.status = 'succeeded'
      state.results = action.payload
    },
    queryFailed(state, action: PayloadAction<string>) {
      state.status = 'failed'
      state.results = []
      state.error = action.payload
    },
    clearQueryResults(state) {
      state.results = []
      state.status = 'idle'
      state.error = null
    },
  },
})

export const {
  setQueryLayer,
  setWhereClause,
  queryStarted,
  querySucceeded,
  queryFailed,
  clearQueryResults,
} = querySlice.actions
export default querySlice.reducer
