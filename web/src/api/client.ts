// API client. Right now every call is served from sample data in the browser.
// When the backend exists, swap each function body for a fetch() to /api/...
// and keep the same signatures, so the pages don't change.
import { MARKETS } from '../markets';
import { centroid, makeSampleParcels } from './mockData';
import type {
  AnalystAnswer,
  MarketId,
  ParcelCollection,
  ParcelFilters,
  ParcelSummary,
  PropertyReport,
} from './types';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const sampleCache = new Map<MarketId, ParcelCollection>();

function samples(marketId: MarketId): ParcelCollection {
  let fc = sampleCache.get(marketId);
  if (!fc) {
    fc = makeSampleParcels(MARKETS[marketId]);
    sampleCache.set(marketId, fc);
  }
  return fc;
}

export function defaultFilters(marketId: MarketId): ParcelFilters {
  return {
    area: MARKETS[marketId].allLabel,
    minBeds: 0,
    hideFlood: true,
    hideSteepSlope: true,
    extraUnitOnly: false,
    layer: 'flipScore',
  };
}

function matches(p: ParcelSummary, f: ParcelFilters, allLabel: string): boolean {
  if (f.area !== allLabel && p.area !== f.area) return false;
  if (f.minPrice != null && (p.price ?? 0) < f.minPrice) return false;
  if (f.maxPrice != null && (p.price ?? Infinity) > f.maxPrice) return false;
  if ((p.beds ?? 0) < f.minBeds) return false;
  if (f.minProfit != null && (p.profit ?? -Infinity) < f.minProfit) return false;
  if (f.hideFlood && p.inFloodZone) return false;
  if (f.hideSteepSlope && p.steepSlope) return false;
  if (f.extraUnitOnly && !p.extraUnitAllowed) return false;
  return true;
}

export async function getParcels(marketId: MarketId, filters: ParcelFilters): Promise<ParcelCollection> {
  await wait(120);
  const allLabel = MARKETS[marketId].allLabel;
  const features = samples(marketId).features.filter((ft) => matches(ft.properties, filters, allLabel));
  return { type: 'FeatureCollection', features };
}

export async function getReport(address: string, marketId: MarketId): Promise<PropertyReport> {
  await wait(250);
  const market = MARKETS[marketId];
  const sample = samples(marketId).features.find(
    (ft) => ft.properties.address.toLowerCase() === address.trim().toLowerCase(),
  );
  const p = sample?.properties;
  const arv = p?.price != null && p.profit != null ? Math.round((p.price * 1.12 + p.profit) / 1000) * 1000 : null;

  return {
    address: address.trim(),
    cityLine: p ? `${p.area}, ${market.state}` : `${market.name}, ${market.state}`,
    parcelId: null,
    zoning: null,
    isSample: Boolean(p),
    verdict: p?.flipScore == null ? null : p.flipScore >= 70 ? 'Strong' : p.flipScore >= 40 ? 'Maybe' : 'Pass',
    summary: null,
    sources: ['County assessor', 'Parcel and zoning maps', 'Comparable sales'],
    basics: [
      { label: 'Lot size', value: null },
      { label: 'House size', value: p?.sqft != null ? `${p.sqft.toLocaleString('en-US')} sqft` : null },
      { label: 'Beds / baths', value: p?.beds != null ? `${p.beds} bd / —` : null },
      { label: 'Year built', value: null },
      { label: 'Zoning', value: null },
      { label: 'Last sale', value: null },
    ],
    valuation: {
      valueNow: p?.price ?? null,
      valueLow: null,
      valueHigh: null,
      arv,
      renoCost: null,
      renoScope: null,
      profit: p?.profit ?? null,
      returnPct: p?.price && p.profit != null ? (p.profit / p.price) * 100 : null,
      months: null,
      flipScore: p?.flipScore ?? null,
    },
    breakdown: [
      { label: 'Purchase price', amount: p?.price ?? null, basis: 'Value now' },
      { label: 'Renovation', amount: null, basis: 'Cost table' },
      { label: 'Holding costs', amount: null, basis: 'Tax, insurance, utilities' },
      { label: 'Financing', amount: null, basis: 'Loan interest' },
      { label: 'Selling costs', amount: null, basis: 'Agent fees, excise tax' },
      { label: 'Sale price after renovation', amount: arv, basis: 'Comps' },
    ],
    condition: [
      { label: 'County condition grade', value: null },
      { label: 'Permit history', value: null },
      { label: 'Age of major systems', value: null },
      { label: 'Roof and yard from aerial photos', value: 'Coming in v2' },
    ],
    upside: [
      { label: 'Extra unit (ADU / backyard cottage)', value: p?.extraUnitAllowed == null ? null : p.extraUnitAllowed ? 'Allowed' : 'Not allowed' },
      { label: 'Lot split', value: null },
      { label: `Walk to ${market.transitLabel}`, value: null },
      { label: 'Area price trend', value: null },
    ],
    issues: [
      { label: 'Flood zone', status: p ? (p.inFloodZone ? 'risk' : 'ok') : null, detail: null },
      { label: 'Steep slope or landslide area', status: p ? (p.steepSlope ? 'watch' : 'ok') : null, detail: null },
      { label: 'Wetlands or streams nearby', status: null, detail: null },
      { label: 'Busy road or rail noise', status: null, detail: null },
      { label: 'Possible unpermitted work', status: null, detail: null },
    ],
    comps: [],
    location: sample ? centroid(sample) : null,
  };
}

export async function askAnalyst(question: string, marketId: MarketId): Promise<AnalystAnswer> {
  await wait(600);
  const market = MARKETS[marketId];
  const top = samples(marketId)
    .features.filter((ft) => !ft.properties.inFloodZone)
    .sort((a, b) => (b.properties.profit ?? 0) - (a.properties.profit ?? 0))
    .slice(0, 3);
  const results = top.map((ft) => ft.properties);

  return {
    isDemo: true,
    steps: [
      'Read the question and picked the filters',
      `Searched parcels in the ${market.name}`,
      'Scored each one with the price model',
      'Ranked by estimated profit',
    ],
    text:
      `Demo mode: the AI analyst isn't connected yet, so these are sample parcels, not an answer to "${question.trim()}". ` +
      'Once the API is live, the analyst will turn your question into a map query and explain the results.',
    results,
    shapes: { type: 'FeatureCollection', features: top },
  };
}
