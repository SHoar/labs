import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { env } from '../../config/env'
import type { GenerateTokenResponse } from '../../services/arcgisAdapter/types'

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl: '' }),
  endpoints: (builder) => ({
    generateToken: builder.mutation<
      GenerateTokenResponse,
      { username: string; password: string }
    >({
      query: ({ username, password }) => ({
        url: env.authTokenUrl,
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          username,
          password,
          client: 'requestip',
          f: 'json',
          expiration: '60',
        }).toString(),
      }),
    }),
  }),
})

export const { useGenerateTokenMutation } = authApi
