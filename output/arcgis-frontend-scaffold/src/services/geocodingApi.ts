import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { env } from '../config/env'
import type { GeocodeResponse } from './arcgisAdapter/types'

export const geocodingApi = createApi({
  reducerPath: 'geocodingApi',
  baseQuery: fetchBaseQuery({ baseUrl: env.geocoderUrl }),
  endpoints: (builder) => ({
    geocode: builder.query<GeocodeResponse, string>({
      query: (address) => ({
        url: '/findAddressCandidates',
        params: {
          f: 'json',
          singleLine: address,
          outFields: 'Addr_type,Match_addr,StAddr,City',
          maxLocations: 6,
        },
      }),
      keepUnusedDataFor: 30,
    }),
  }),
})

export const { useGeocodeQuery, useLazyGeocodeQuery } = geocodingApi
