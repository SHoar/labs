export type ServiceType = 'tiled' | 'map-image' | 'feature' | 'vector-tile'

export interface BasemapDescriptor {
  id: string
  title: string
  thumbnailUrl?: string
  serviceUrl: string
  serviceType: ServiceType
  defaultVisibility?: boolean
}

export interface LayerDescriptor {
  id: string
  title: string
  group?: string
  serviceUrl: string
  serviceType: ServiceType
  sublayerIds?: number[]
  defaultVisible?: boolean
  minScale?: number
  maxScale?: number
  queryable?: boolean
  identifiable?: boolean
}

export interface BasemapsCatalog {
  basemaps: BasemapDescriptor[]
  defaultBasemapId?: string
}

export interface LayersCatalog {
  layers: LayerDescriptor[]
}

export interface GeocodeCandidate {
  location: { x: number; y: number }
  extent?: {
    xmin: number
    ymin: number
    xmax: number
    ymax: number
  }
  address: string
  score: number
}

export interface GeocodeResponse {
  candidates: GeocodeCandidate[]
}

export interface IdentifyResult {
  layerId: string
  layerTitle: string
  objectId?: number
  displayFieldName?: string
  attributes: Record<string, unknown>
  geometry?: {
    x?: number
    y?: number
    rings?: number[][][]
    paths?: number[][][]
    spatialReference?: { wkid?: number }
  }
}

export interface QueryResultRow {
  objectId?: number
  attributes: Record<string, unknown>
}

export interface AuthToken {
  token: string
  expires: number
}

export interface GenerateTokenResponse {
  token: string
  expires: number
  ssl?: boolean
}
