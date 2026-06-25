import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface MapState {
  center: [number, number]
  zoom: number
  spatialReferenceWkid: number
  viewReady: boolean
}

const initialState: MapState = {
  center: [-98.5795, 39.8283],
  zoom: 4,
  spatialReferenceWkid: 4326,
  viewReady: false,
}

const mapSlice = createSlice({
  name: 'map',
  initialState,
  reducers: {
    setCenter(state, action: PayloadAction<[number, number]>) {
      state.center = action.payload
    },
    setZoom(state, action: PayloadAction<number>) {
      state.zoom = action.payload
    },
    setViewReady(state, action: PayloadAction<boolean>) {
      state.viewReady = action.payload
    },
    goToLocation(
      state,
      action: PayloadAction<{ center: [number, number]; zoom?: number }>,
    ) {
      state.center = action.payload.center
      if (action.payload.zoom !== undefined) {
        state.zoom = action.payload.zoom
      }
    },
  },
})

export const { setCenter, setZoom, setViewReady, goToLocation } = mapSlice.actions
export default mapSlice.reducer
