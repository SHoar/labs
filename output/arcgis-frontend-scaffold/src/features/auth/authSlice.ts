import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface AuthState {
  username: string | null
  isAuthenticated: boolean
  expiresAt: number | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: AuthState = {
  username: null,
  isAuthenticated: false,
  expiresAt: null,
  status: 'idle',
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authStarted(state) {
      state.status = 'loading'
      state.error = null
    },
    authSucceeded(state, action: PayloadAction<{ username: string; expiresAt: number }>) {
      state.status = 'succeeded'
      state.isAuthenticated = true
      state.username = action.payload.username
      state.expiresAt = action.payload.expiresAt
      state.error = null
    },
    authFailed(state, action: PayloadAction<string>) {
      state.status = 'failed'
      state.isAuthenticated = false
      state.username = null
      state.expiresAt = null
      state.error = action.payload
    },
    authLoggedOut(state) {
      state.status = 'idle'
      state.isAuthenticated = false
      state.username = null
      state.expiresAt = null
      state.error = null
    },
  },
})

export const { authStarted, authSucceeded, authFailed, authLoggedOut } = authSlice.actions
export default authSlice.reducer
