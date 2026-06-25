import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { IdentifyResult } from '../../services/arcgisAdapter/types'

export interface IdentifyState {
  results: IdentifyResult[]
  screenPoint: { x: number; y: number } | null
  isOpen: boolean
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
}

const initialState: IdentifyState = {
  results: [],
  screenPoint: null,
  isOpen: false,
  status: 'idle',
}

const identifySlice = createSlice({
  name: 'identify',
  initialState,
  reducers: {
    identifyStarted(state, action: PayloadAction<{ x: number; y: number }>) {
      state.status = 'loading'
      state.screenPoint = action.payload
      state.isOpen = true
    },
    identifySucceeded(state, action: PayloadAction<IdentifyResult[]>) {
      state.status = 'succeeded'
      state.results = action.payload
    },
    identifyFailed(state) {
      state.status = 'failed'
      state.results = []
    },
    closeIdentifyPopup(state) {
      state.isOpen = false
      state.results = []
      state.screenPoint = null
      state.status = 'idle'
    },
  },
})

export const { identifyStarted, identifySucceeded, identifyFailed, closeIdentifyPopup } =
  identifySlice.actions
export default identifySlice.reducer
