# FlipScout

AI and GIS tool that finds homes worth flipping and explains the profit.

Type an address and get a report: value now, value after renovation, renovation cost, profit after all costs, condition, upside (extra units, lot splits, transit) and issues (flood zones, steep slopes, noise). Or explore a map of every parcel scored by flip potential, and ask an AI analyst questions in plain English.

**Markets:** Seattle area (King County) and SF Bay Area (San Francisco, San Mateo, San Jose).

> Status: front end v0.1, running on sample data. The data pipeline, price model and AI API come next.

## Repo layout

```
web/        React + TypeScript + Vite front end (MapLibre map)
api/        (next) backend and AI analyst agent
pipeline/   (next) GIS data loading per county, price model, backtest
```

## Run the front end

```bash
cd web
npm install
cp .env.example .env.local   # optional: add a free MapTiler key for satellite view
npm run dev                  # http://localhost:5173
```

`npm run build` makes a static site in `web/dist`. The app uses client-side routes, so the host must send unknown paths to `index.html`.

## How the front end is built

- **Pages:** Explore map (`/`), Address report (`/report?address=...`), AI analyst (`/analyst`).
- **API layer:** `web/src/api/client.ts` is the only place that fetches data. Today it serves sample parcels from the browser; each function will become a `fetch()` to the backend with the same signature, so pages don't change.
- **Markets:** `web/src/markets.ts`. Adding a market is a config entry here plus a loader in the pipeline.
- **Map:** MapLibre GL. Satellite with labels from MapTiler when `VITE_MAPTILER_KEY` is set, otherwise OpenStreetMap. Parcels are a GeoJSON layer coloured by the chosen score.

## Roadmap

1. Pipeline: load King County parcels, sales, zoning and hazard layers into PostGIS.
2. Price model (XGBoost with location features) and flip score.
3. API: parcels, report and AI analyst (tool use over PostGIS, answers only from data).
4. Backtest against real past flips; evals for the analyst.
5. Bay Area loaders (SF, San Mateo cities, San Jose).
6. v2: condition from aerial photos, zoning code reader, 3D view.

## Disclaimer

Estimates only, from public records and a statistical model. Not an appraisal, inspection or financial advice.
