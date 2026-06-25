# ArcGIS Frontend Scaffold

React + TypeScript + Vite application scaffold for internal ArcGIS Server deployments. State is organized with **Redux Toolkit slices** and **RTK Query** service modules. The map canvas uses **@arcgis/core** `MapView`, wired to basemap selection, operational layer toggles, geocoding search, identify-on-click, and attribute query tools.

## Architecture

```
src/
├── store/                 # Redux store + typed hooks
├── features/
│   ├── map/               # Center, zoom, view readiness
│   ├── basemap/           # Selected basemap id
│   ├── layers/            # Visible operational layer ids
│   ├── search/            # Geocode query + results
│   ├── identify/          # Map click identify results
│   ├── query/             # Attribute query state
│   └── auth/              # Portal token auth + token manager
├── services/
│   ├── basemapApi.ts      # RTK Query → basemaps.json
│   ├── layersApi.ts       # RTK Query → layers.json
│   ├── geocodingApi.ts    # RTK Query → ArcGIS geocoder (external)
│   └── arcgisAdapter/     # Layer factory, identify, query, REST discovery
└── components/            # App shell, sidebar panels, MapCanvas
```

## Environment

Copy `.env.example` to `.env` and set URLs for your deployment:

| Variable | Purpose |
|----------|---------|
| `VITE_PORTAL_URL` | Internal Portal base URL |
| `VITE_AUTH_TOKEN_URL` | Portal `generateToken` or IdP proxy |
| `VITE_GEOCODER_URL` | Geocoder REST endpoint (external by default) |
| `VITE_BASEMAP_SERVICE_ROOT` | ArcGIS Server basemap folder REST root |
| `VITE_OPERATIONAL_API_ROOT` | Internal API serving catalog JSON |
| `VITE_DEV_TOKEN` | Optional dev token (omit in production) |

For local development with bundled fixtures, use:

```env
VITE_OPERATIONAL_API_ROOT=/api
```

Fixture catalogs live in `public/api/basemaps.json` and `public/api/layers.json`.

A pre-built source archive is also available at [`../arcgis-frontend-scaffold.tar.gz`](../arcgis-frontend-scaffold.tar.gz) (excludes `node_modules` and `dist`).

## Backend contracts

### `GET {OPERATIONAL_API_ROOT}/basemaps.json`

```json
{
  "defaultBasemapId": "internal-streets",
  "basemaps": [
    {
      "id": "internal-streets",
      "title": "Internal Streets",
      "serviceUrl": "https://gis.internal.example.com/arcgis/rest/services/Basemaps/Streets/MapServer",
      "serviceType": "tiled"
    }
  ]
}
```

Supported `serviceType` values: `tiled`, `map-image`, `feature`, `vector-tile`.

### `GET {OPERATIONAL_API_ROOT}/layers.json`

```json
{
  "layers": [
    {
      "id": "parcels",
      "title": "Parcels",
      "group": "Cadastre",
      "serviceUrl": "https://gis.internal.example.com/arcgis/rest/services/Operational/Parcels/FeatureServer/0",
      "serviceType": "feature",
      "defaultVisible": true,
      "queryable": true,
      "identifiable": true
    }
  ]
}
```

Your backend can generate these catalogs from Portal/Server service discovery. The adapter also exposes `discoverServicesFromRest()` as a fallback for direct REST traversal.

## Auth

Sign-in uses Portal `generateToken` via RTK Query (`authApi`). Tokens are cached in `tokenManager` and attached to internal API requests (Bearer header) and ArcGIS layer URLs (`?token=`). For air-gapped dev, set `VITE_DEV_TOKEN`.

## Map tools

- **Search** — ArcGIS World Geocoder (`geocodingApi`), pans map and drops a graphic
- **Identify** — click the map to query visible identifiable layers
- **Attribute query** — run SQL `WHERE` against visible feature layers

## Scripts

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview
```

## Air-gapped deployment pattern

1. Host Portal + ArcGIS Server internally.
2. Serve `basemaps.json` / `layers.json` from your operational API (no external calls except geocoder if allowed).
3. Point `VITE_GEOCODER_URL` at an internal geocoder or disable search UI.
4. Use Portal OAuth/token flow via `VITE_AUTH_TOKEN_URL`.

## Next extensions

- Portal OAuth 2.0 authorization code flow (replace password grant)
- Sublayer visibility UI for map image services
- MSW-based offline mocks for CI
- `@arcgis/map-components` web components shell
