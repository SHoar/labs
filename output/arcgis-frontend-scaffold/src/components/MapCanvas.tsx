import { useEffect, useRef, useState } from 'react'
import Map from '@arcgis/core/Map'
import MapView from '@arcgis/core/views/MapView'
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer'
import Graphic from '@arcgis/core/Graphic'
import Point from '@arcgis/core/geometry/Point'
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol'
import '@arcgis/core/assets/esri/themes/light/main.css'
import { useGetBasemapsQuery } from '../services/basemapApi'
import { useGetLayersQuery } from '../services/layersApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { setViewReady } from '../features/map/mapSlice'
import { createBasemapLayer, createOperationalLayer } from '../services/arcgisAdapter'
import type { BasemapDescriptor, LayerDescriptor } from '../services/arcgisAdapter/types'
import { useIdentify } from '../map/hooks'
import { IdentifyPopup } from './IdentifyPopup'

interface MapCanvasProps {
  onViewReady?: (view: MapView | null) => void
}

export function MapCanvas({ onViewReady }: MapCanvasProps) {
  const mapDivRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<MapView | null>(null)
  const [view, setView] = useState<MapView | null>(null)

  const dispatch = useAppDispatch()
  const selectedBasemapId = useAppSelector((s) => s.basemap.selectedBasemapId)
  const visibleLayerIds = useAppSelector((s) => s.layers.visibleLayerIds)
  const mapCenter = useAppSelector((s) => s.map.center)
  const mapZoom = useAppSelector((s) => s.map.zoom)
  const selectedResult = useAppSelector((s) => s.search.selectedResult)

  const { data: basemapCatalog } = useGetBasemapsQuery()
  const { data: layerCatalog } = useGetLayersQuery()

  const identifiableLayers = (layerCatalog?.layers ?? []).filter(
    (l: LayerDescriptor) => l.identifiable !== false,
  )
  const { runIdentify } = useIdentify(view, identifiableLayers)

  useEffect(() => {
    if (!mapDivRef.current || viewRef.current) return

    const map = new Map({ basemap: undefined })
    const graphicsLayer = new GraphicsLayer({ id: 'search-results' })
    map.add(graphicsLayer)

    const mapView = new MapView({
      container: mapDivRef.current,
      map,
      center: mapCenter,
      zoom: mapZoom,
    })

    viewRef.current = mapView
    setView(mapView)
    onViewReady?.(mapView)

    mapView.when(() => dispatch(setViewReady(true)))

    const clickHandle = mapView.on('click', (event) => {
      runIdentify(event.x, event.y)
    })

    return () => {
      clickHandle.remove()
      mapView.destroy()
      viewRef.current = null
      setView(null)
      onViewReady?.(null)
      dispatch(setViewReady(false))
    }
  }, [dispatch, runIdentify, onViewReady])

  useEffect(() => {
    const mapView = viewRef.current
    if (!mapView?.map || !basemapCatalog || !selectedBasemapId) return

    const descriptor = basemapCatalog.basemaps.find(
      (b: BasemapDescriptor) => b.id === selectedBasemapId,
    )
    if (!descriptor) return

    const existing = mapView.map.findLayerById(`basemap-${descriptor.id}`)
    if (existing) return

    mapView.map.layers
      .filter((l) => l.id.startsWith('basemap-'))
      .forEach((l) => mapView.map!.remove(l))

    const basemapLayer = createBasemapLayer(descriptor)
    basemapLayer.id = `basemap-${descriptor.id}`
    mapView.map.add(basemapLayer, 0)
  }, [basemapCatalog, selectedBasemapId])

  useEffect(() => {
    const mapView = viewRef.current
    if (!mapView?.map || !layerCatalog) return

    for (const descriptor of layerCatalog.layers) {
      let layer = mapView.map.findLayerById(descriptor.id)
      if (!layer) {
        layer = createOperationalLayer(descriptor)
        mapView.map.add(layer)
      }
      layer.visible = visibleLayerIds.includes(descriptor.id)
    }
  }, [layerCatalog, visibleLayerIds])

  useEffect(() => {
    const mapView = viewRef.current
    if (!mapView) return
    mapView.goTo({ center: mapCenter, zoom: mapZoom })
  }, [mapCenter, mapZoom])

  useEffect(() => {
    const mapView = viewRef.current
    if (!mapView?.map || !selectedResult) return

    const graphicsLayer = mapView.map.findLayerById('search-results') as GraphicsLayer
    if (!graphicsLayer) return

    graphicsLayer.removeAll()
    const point = new Point({
      longitude: selectedResult.location.x,
      latitude: selectedResult.location.y,
    })
    const graphic = new Graphic({
      geometry: point,
      symbol: new SimpleMarkerSymbol({
        color: '#e67e22',
        size: 10,
        outline: { color: '#fff', width: 1 },
      }),
    })
    graphicsLayer.add(graphic)
  }, [selectedResult])

  return (
    <div className="map-container">
      <div ref={mapDivRef} className="map-view" />
      <IdentifyPopup />
    </div>
  )
}

export { MapCanvas as default }
export type { MapView }
