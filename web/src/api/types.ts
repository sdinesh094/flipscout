// Shapes shared by the UI and the (future) API.
// Any value can be null until the data pipeline fills it in.

export type MarketId = 'seattle' | 'bay';

export type MapLayer = 'flipScore' | 'renoGap' | 'zoningUpside';

export interface Market {
  id: MarketId;
  name: string;
  state: string;
  /** [lng, lat] */
  center: [number, number];
  zoom: number;
  /** Cities or neighbourhoods covered in this market. */
  areas: string[];
  /** Label for "every area in this market". */
  allLabel: string;
  transitLabel: string;
  searchHint: string;
}

export interface ParcelFilters {
  area: string;
  minPrice?: number;
  maxPrice?: number;
  minBeds: number;
  minProfit?: number;
  hideFlood: boolean;
  hideSteepSlope: boolean;
  extraUnitOnly: boolean;
  layer: MapLayer;
}

export interface ParcelSummary {
  id: string;
  address: string;
  area: string;
  beds: number | null;
  sqft: number | null;
  price: number | null;
  profit: number | null;
  /** 0 to 100 */
  flipScore: number | null;
  /** 0 to 100: how much more renovated homes sell for nearby */
  renoGap: number | null;
  /** 0 to 100: extra units or lot split allowed by zoning */
  zoningUpside: number | null;
  inFloodZone: boolean;
  steepSlope: boolean;
  extraUnitAllowed: boolean | null;
}

export type ParcelCollection = GeoJSON.FeatureCollection<GeoJSON.Polygon, ParcelSummary>;

export type Verdict = 'Strong' | 'Maybe' | 'Pass';
export type IssueStatus = 'ok' | 'watch' | 'risk';

export interface LabeledValue {
  label: string;
  value: string | null;
}

export interface Issue {
  label: string;
  status: IssueStatus | null;
  detail: string | null;
}

export interface CostLine {
  label: string;
  amount: number | null;
  basis: string;
}

export interface Comp {
  address: string;
  soldDate: string | null;
  price: number | null;
  pricePerSqft: number | null;
  distanceMi: number | null;
  renovated: boolean | null;
}

export interface PropertyReport {
  address: string;
  cityLine: string;
  parcelId: string | null;
  zoning: string | null;
  isSample: boolean;
  verdict: Verdict | null;
  summary: string | null;
  sources: string[];
  basics: LabeledValue[];
  valuation: {
    valueNow: number | null;
    valueLow: number | null;
    valueHigh: number | null;
    arv: number | null;
    renoCost: number | null;
    renoScope: string | null;
    profit: number | null;
    returnPct: number | null;
    months: number | null;
    flipScore: number | null;
  };
  breakdown: CostLine[];
  condition: LabeledValue[];
  upside: LabeledValue[];
  issues: Issue[];
  comps: Comp[];
  /** [lng, lat] */
  location: [number, number] | null;
}

export interface AnalystAnswer {
  steps: string[];
  text: string;
  results: ParcelSummary[];
  /** The same results as map shapes. */
  shapes: ParcelCollection;
  isDemo: boolean;
}
