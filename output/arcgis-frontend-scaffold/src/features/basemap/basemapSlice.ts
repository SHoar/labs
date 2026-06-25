import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface BasemapState {
  selectedBasemapId: string | null
}

const initialState: BasemapState = {
  selectedBasemapId: null,
}

const basemapSlice = createSlice({
  name: 'basemap',
  initialState,
  reducers: {
    selectBasemap(state, action: PayloadAction<string>) {
      state.selectedBasemapId = action.payload
    },
    clearBasemap(state) {
      state.selectedBasemapId = null
    },
  },
})

export const { selectBasemap, clearBasemap } = basemapSlice.actions
export default basemapSlice.reducer
