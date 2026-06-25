import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { env } from '../config/env'
import type { BasemapsCatalog } from './arcgisAdapter/types'
import { getAccessToken } from '../features/auth/tokenManager'

export const basemapApi = createApi({
  reducerPath: 'basemapApi',
  baseQuery: fetchBaseQuery({
    baseUrl: env.operationalApiRoot,
    prepareHeaders: (headers) => {
      const token = getAccessToken()
      if (token) headers.set('Authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['Basemaps'],
  endpoints: (builder) => ({
    getBasemaps: builder.query<BasemapsCatalog, void>({
      query: () => '/basemaps.json',
      providesTags: ['Basemaps'],
    }),
  }),
})

export const { useGetBasemapsQuery } = basemapApi
