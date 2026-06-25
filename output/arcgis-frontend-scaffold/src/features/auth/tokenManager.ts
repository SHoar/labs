import { env } from '../../config/env'
import type { AuthToken } from '../../services/arcgisAdapter/types'

let cachedToken: AuthToken | null = null

export function getAccessToken(): string | undefined {
  if (cachedToken && cachedToken.expires > Date.now()) {
    return cachedToken.token
  }
  if (env.devToken) {
    return env.devToken
  }
  return undefined
}

export function setAccessToken(token: string, expiresMs: number): void {
  cachedToken = { token, expires: expiresMs }
}

export function clearAccessToken(): void {
  cachedToken = null
}

export function isTokenValid(): boolean {
  return Boolean(getAccessToken())
}

export async function fetchPortalToken(
  username: string,
  password: string,
): Promise<AuthToken> {
  const body = new URLSearchParams({
    username,
    password,
    client: 'requestip',
    f: 'json',
    expiration: '60',
  })

  const response = await fetch(env.authTokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  if (!response.ok) {
    throw new Error(`Token request failed: ${response.status}`)
  }

  const data = await response.json()
  if (data.error) {
    throw new Error(data.error.message ?? 'Token request failed')
  }

  const expiresMs = Date.now() + (data.expires ?? 3600) * 1000
  setAccessToken(data.token, expiresMs)
  return { token: data.token, expires: expiresMs }
}
