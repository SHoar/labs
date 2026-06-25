import { useCallback } from 'react'
import type MapView from '@arcgis/core/views/MapView'
import type FeatureLayer from '@arcgis/core/layers/FeatureLayer'
import { useAppDispatch } from '../store/hooks'
import {
  identifyStarted,
  identifySucceeded,
  identifyFailed,
} from '../features/identify/identifySlice'
import { identifyAtPoint, queryLayer } from '../services/arcgisAdapter'
import type { LayerDescriptor } from '../services/arcgisAdapter/types'

export function useIdentify(
  view: MapView | null,
  identifiableLayers: LayerDescriptor[],
) {
  const dispatch = useAppDispatch()

  const runIdentify = useCallback(
    async (screenX: number, screenY: number) => {
      if (!view) return

      dispatch(identifyStarted({ x: screenX, y: screenY }))

      try {
        const mapPoint = view.toMap({ x: screenX, y: screenY })
        if (!mapPoint) {
          dispatch(identifyFailed())
          return
        }

        const mapLayers = view.map?.layers.toArray() ?? []
        const targetIds = new Set(identifiableLayers.map((l) => l.id))
        const layersToQuery = mapLayers.filter(
          (layer) => layer.visible && targetIds.has(layer.id),
        )

        const allResults = await Promise.all(
          layersToQuery.map((layer) => identifyAtPoint(layer, mapPoint)),
        )

        dispatch(identifySucceeded(allResults.flat()))
      } catch {
        dispatch(identifyFailed())
      }
    },
    [view, identifiableLayers, dispatch],
  )

  return { runIdentify }
}

export function useLayerQuery(view: MapView | null) {
  const runQuery = useCallback(
    async (layerId: string, where: string) => {
      if (!view?.map) return []

      const layer = view.map.findLayerById(layerId) as FeatureLayer | undefined
      if (!layer || layer.type !== 'feature') {
        throw new Error('Selected layer is not queryable')
      }

      return queryLayer(layer, where)
    },
    [view],
  )

  return { runQuery }
}
