import { env } from '../../config/env'
import type { BasemapsCatalog, LayersCatalog } from './types'
import { getAccessToken } from '../../features/auth/tokenManager'

async function fetchJson<T>(url: string): Promise<T> {
  const token = getAccessToken()
  const headers: HeadersInit = { Accept: 'application/json' }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(url, { headers })
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`)
  }
  return response.json() as Promise<T>
}

/** Fetch basemap catalog from internal API (`basemaps.json` contract). */
export async function fetchBasemapCatalog(): Promise<BasemapsCatalog> {
  const url = `${env.operationalApiRoot.replace(/\/$/, '')}/basemaps.json`
  return fetchJson<BasemapsCatalog>(url)
}

/** Fetch operational layer catalog from internal API (`layers.json` contract). */
export async function fetchLayerCatalog(): Promise<LayersCatalog> {
  const url = `${env.operationalApiRoot.replace(/\/$/, '')}/layers.json`
  return fetchJson<LayersCatalog>(url)
}

/** Discover services directly from ArcGIS Server REST root (fallback / adapter path). */
export async function discoverServicesFromRest(
  serviceRoot: string,
): Promise<{ name: string; type: string; url: string }[]> {
  const token = getAccessToken()
  const params = new URLSearchParams({ f: 'json' })
  if (token) params.set('token', token)

  const response = await fetch(`${serviceRoot.replace(/\/$/, '')}?${params}`)
  if (!response.ok) {
    throw new Error(`Service discovery failed: ${response.status}`)
  }

  const data = await response.json()
  const services: { name: string; type: string; url: string }[] = []

  for (const folder of data.folders ?? []) {
    if (folder === 'Utilities') continue
    const folderUrl = `${serviceRoot.replace(/\/$/, '')}/${folder}`
    const folderData = await fetchJson<{ services?: { name: string; type: string }[] }>(
      `${folderUrl}?${params}`,
    )
    for (const svc of folderData.services ?? []) {
      services.push({
        name: `${folder}/${svc.name}`,
        type: svc.type,
        url: `${folderUrl}/${svc.name}/${svc.type === 'MapServer' ? 'MapServer' : svc.type === 'FeatureServer' ? 'FeatureServer' : 'MapServer'}`,
      })
    }
  }

  for (const svc of data.services ?? []) {
    services.push({
      name: svc.name,
      type: svc.type,
      url: `${serviceRoot.replace(/\/$/, '')}/${svc.name}/${svc.type === 'MapServer' ? 'MapServer' : svc.type === 'FeatureServer' ? 'FeatureServer' : 'MapServer'}`,
    })
  }

  return services
}

export { fetchBasemapCatalog as default }
