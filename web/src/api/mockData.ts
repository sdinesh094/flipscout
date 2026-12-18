// Sample parcels so the UI can be built before the data pipeline exists.
// They are clearly labelled "Sample parcel N" and are not real properties.
import type { Market, ParcelCollection, ParcelSummary } from './types';

/** Small seeded random number generator, so the sample data is stable between reloads. */
function seeded(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLS = 12;
const ROWS = 10;
const STEP_LNG = 0.0009;
const STEP_LAT = 0.0006;
const LOT_W = 0.0007;
const LOT_H = 0.00045;

export function makeSampleParcels(market: Market): ParcelCollection {
  const rand = seeded(market.id === 'seattle' ? 42 : 7);
  const [lng0, lat0] = market.center;
  const [minPrice, maxPrice] = market.id === 'seattle' ? [450_000, 950_000] : [900_000, 2_200_000];
  const features: ParcelCollection['features'] = [];

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const i = row * COLS + col;
      const west = lng0 + (col - COLS / 2) * STEP_LNG;
      const south = lat0 + (row - ROWS / 2) * STEP_LAT;
      const price = Math.round((minPrice + rand() * (maxPrice - minPrice)) / 1000) * 1000;
      const flipScore = Math.round(rand() * 100);
      const profit = Math.round(((flipScore / 100) * 0.25 * price - 0.03 * price) / 1000) * 1000;

      const props: ParcelSummary = {
        id: `${market.id}-${i + 1}`,
        address: `Sample parcel ${i + 1}`,
        area: market.areas[i % market.areas.length],
        beds: 2 + Math.floor(rand() * 4),
        sqft: Math.round((900 + rand() * 1700) / 10) * 10,
        price,
        profit,
        flipScore,
        renoGap: Math.round(rand() * 100),
        zoningUpside: Math.round(rand() * 100),
        inFloodZone: rand() < 0.08,
        steepSlope: rand() < 0.1,
        extraUnitAllowed: rand() < 0.6,
      };

      features.push({
        type: 'Feature',
        id: i,
        properties: props,
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [west, south],
              [west + LOT_W, south],
              [west + LOT_W, south + LOT_H],
              [west, south + LOT_H],
              [west, south],
            ],
          ],
        },
      });
    }
  }

  return { type: 'FeatureCollection', features };
}

export function centroid(feature: ParcelCollection['features'][number]): [number, number] {
  const ring = feature.geometry.coordinates[0];
  const pts = ring.slice(0, -1);
  const lng = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const lat = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return [lng, lat];
}
