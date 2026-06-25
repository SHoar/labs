import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface LayersState {
  visibleLayerIds: string[]
}

const initialState: LayersState = {
  visibleLayerIds: [],
}

const layersSlice = createSlice({
  name: 'layers',
  initialState,
  reducers: {
    setVisibleLayers(state, action: PayloadAction<string[]>) {
      state.visibleLayerIds = action.payload
    },
    toggleLayer(state, action: PayloadAction<string>) {
      const id = action.payload
      const index = state.visibleLayerIds.indexOf(id)
      if (index >= 0) {
        state.visibleLayerIds.splice(index, 1)
      } else {
        state.visibleLayerIds.push(id)
      }
    },
    showLayer(state, action: PayloadAction<string>) {
      if (!state.visibleLayerIds.includes(action.payload)) {
        state.visibleLayerIds.push(action.payload)
      }
    },
    hideLayer(state, action: PayloadAction<string>) {
      state.visibleLayerIds = state.visibleLayerIds.filter((id) => id !== action.payload)
    },
  },
})

export const { setVisibleLayers, toggleLayer, showLayer, hideLayer } = layersSlice.actions
export default layersSlice.reducer
