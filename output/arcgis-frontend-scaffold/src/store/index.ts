import { configureStore } from '@reduxjs/toolkit'
import mapReducer from '../features/map/mapSlice'
import basemapReducer from '../features/basemap/basemapSlice'
import layersReducer from '../features/layers/layersSlice'
import searchReducer from '../features/search/searchSlice'
import identifyReducer from '../features/identify/identifySlice'
import queryReducer from '../features/query/querySlice'
import authReducer from '../features/auth/authSlice'
import { basemapApi } from '../services/basemapApi'
import { layersApi } from '../services/layersApi'
import { geocodingApi } from '../services/geocodingApi'
import { authApi } from '../features/auth/authApi'

export const store = configureStore({
  reducer: {
    map: mapReducer,
    basemap: basemapReducer,
    layers: layersReducer,
    search: searchReducer,
    identify: identifyReducer,
    query: queryReducer,
    auth: authReducer,
    [basemapApi.reducerPath]: basemapApi.reducer,
    [layersApi.reducerPath]: layersApi.reducer,
    [geocodingApi.reducerPath]: geocodingApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      basemapApi.middleware,
      layersApi.middleware,
      geocodingApi.middleware,
      authApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
