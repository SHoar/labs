export const env = {
  portalUrl: import.meta.env.VITE_PORTAL_URL as string,
  authTokenUrl: import.meta.env.VITE_AUTH_TOKEN_URL as string,
  geocoderUrl: import.meta.env.VITE_GEOCODER_URL as string,
  basemapServiceRoot: import.meta.env.VITE_BASEMAP_SERVICE_ROOT as string,
  operationalApiRoot: import.meta.env.VITE_OPERATIONAL_API_ROOT as string,
  devToken: (import.meta.env.VITE_DEV_TOKEN as string) || undefined,
} as const

export function requireEnv(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}
