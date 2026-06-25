import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { env } from '../config/env'
import type { LayersCatalog } from './arcgisAdapter/types'
import { getAccessToken } from '../features/auth/tokenManager'

export const layersApi = createApi({
  reducerPath: 'layersApi',
  baseQuery: fetchBaseQuery({
    baseUrl: env.operationalApiRoot,
    prepareHeaders: (headers) => {
      const token = getAccessToken()
      if (token) headers.set('Authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['Layers'],
  endpoints: (builder) => ({
    getLayers: builder.query<LayersCatalog, void>({
      query: () => '/layers.json',
      providesTags: ['Layers'],
    }),
  }),
})

export const { useGetLayersQuery } = layersApi
