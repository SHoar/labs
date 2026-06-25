import TileLayer from '@arcgis/core/layers/TileLayer'
import MapImageLayer from '@arcgis/core/layers/MapImageLayer'
import FeatureLayer from '@arcgis/core/layers/FeatureLayer'
import VectorTileLayer from '@arcgis/core/layers/VectorTileLayer'
import type Layer from '@arcgis/core/layers/Layer'
import type Point from '@arcgis/core/geometry/Point'
import type { BasemapDescriptor, LayerDescriptor, IdentifyResult, QueryResultRow } from './types'
import { getAccessToken } from '../../features/auth/tokenManager'

function withToken(url: string): string {
  const token = getAccessToken()
  if (!token) return url
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}token=${encodeURIComponent(token)}`
}

export function createBasemapLayer(descriptor: BasemapDescriptor): Layer {
  const url = withToken(descriptor.serviceUrl)

  switch (descriptor.serviceType) {
    case 'tiled':
      return new TileLayer({ url, id: descriptor.id, title: descriptor.title })
    case 'map-image':
      return new MapImageLayer({ url, id: descriptor.id, title: descriptor.title })
    case 'vector-tile':
      return new VectorTileLayer({ url, id: descriptor.id, title: descriptor.title })
    case 'feature':
      return new FeatureLayer({ url, id: descriptor.id, title: descriptor.title })
    default:
      throw new Error(`Unsupported basemap service type: ${descriptor.serviceType}`)
  }
}

export function createOperationalLayer(descriptor: LayerDescriptor): Layer {
  const url = withToken(descriptor.serviceUrl)

  switch (descriptor.serviceType) {
    case 'tiled':
      return new TileLayer({
        url,
        id: descriptor.id,
        title: descriptor.title,
        visible: descriptor.defaultVisible ?? false,
        minScale: descriptor.minScale,
        maxScale: descriptor.maxScale,
      })
    case 'map-image': {
      const layer = new MapImageLayer({
        url,
        id: descriptor.id,
        title: descriptor.title,
        visible: descriptor.defaultVisible ?? false,
        minScale: descriptor.minScale,
        maxScale: descriptor.maxScale,
      })
      if (descriptor.sublayerIds?.length) {
        layer.when(() => {
          layer.allSublayers.forEach((sublayer) => {
            sublayer.visible = descriptor.sublayerIds!.includes(sublayer.id)
          })
        })
      }
      return layer
    }
    case 'feature':
      return new FeatureLayer({
        url,
        id: descriptor.id,
        title: descriptor.title,
        visible: descriptor.defaultVisible ?? false,
        minScale: descriptor.minScale,
        maxScale: descriptor.maxScale,
        outFields: ['*'],
      })
    case 'vector-tile':
      return new VectorTileLayer({
        url,
        id: descriptor.id,
        title: descriptor.title,
        visible: descriptor.defaultVisible ?? false,
      })
    default:
      throw new Error(`Unsupported layer service type: ${descriptor.serviceType}`)
  }
}

export async function identifyAtPoint(
  layer: Layer,
  mapPoint: Point,
  tolerance = 5,
): Promise<IdentifyResult[]> {
  if (!('url' in layer) || !layer.url) return []

  const layerUrl = withToken(layer.url as string)
  const geometry = JSON.stringify({
    x: mapPoint.x,
    y: mapPoint.y,
    spatialReference: mapPoint.spatialReference?.toJSON(),
  })

  const params = new URLSearchParams({
    f: 'json',
    geometry,
    geometryType: 'esriGeometryPoint',
    tolerance: String(tolerance),
    mapExtent: JSON.stringify({
      xmin: mapPoint.x - tolerance,
      ymin: mapPoint.y - tolerance,
      xmax: mapPoint.x + tolerance,
      ymax: mapPoint.y + tolerance,
      spatialReference: mapPoint.spatialReference?.toJSON(),
    }),
    imageDisplay: '800,600,96',
    returnGeometry: 'true',
  })

  const response = await fetch(`${layerUrl}/identify?${params}`)
  if (!response.ok) return []

  const data = await response.json()
  const results = data.results ?? []

  return results.map(
    (result: {
      attributes: Record<string, unknown>
      displayFieldName?: string
      value?: unknown
      layerName?: string
    }) => ({
      layerId: layer.id,
      layerTitle: (layer.title as string) ?? result.layerName ?? layer.id,
      objectId: result.attributes?.OBJECTID as number | undefined,
      displayFieldName: result.displayFieldName,
      attributes: result.attributes ?? {},
    }),
  )
}

export async function queryLayer(
  layer: FeatureLayer,
  where: string,
  outFields = '*',
): Promise<QueryResultRow[]> {
  const query = layer.createQuery()
  query.where = where
  query.outFields = outFields === '*' ? ['*'] : outFields.split(',').map((f) => f.trim())
  query.returnGeometry = false

  const result = await layer.queryFeatures(query)
  return result.features.map((feature) => ({
    objectId: feature.attributes?.OBJECTID as number | undefined,
    attributes: feature.attributes ?? {},
  }))
}
