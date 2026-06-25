# ArcGIS Frontend Scaffold

This directory contains a self-contained **React + TypeScript + Vite** scaffold for internal ArcGIS Server / Portal frontends.

## Quick start

```bash
cd output/arcgis-frontend-scaffold
cp .env.example .env
# Set VITE_OPERATIONAL_API_ROOT=/api for local fixtures
npm install
npm run dev
```

See [arcgis-frontend-scaffold/README.md](./arcgis-frontend-scaffold/README.md) for architecture, backend contracts, and deployment notes.

## What's included

- Redux Toolkit slices: map, basemap, layers, search, identify, query, auth
- RTK Query APIs: basemaps, layers, geocoding, token generation
- ArcGIS service adapter: layer factory, identify, attribute query, REST discovery
- Responsive app shell with sidebar + MapView canvas
- Local fixture catalogs under `public/api/`
