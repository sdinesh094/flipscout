import type { MapLayer, Market, ParcelFilters } from '../api/types';

interface FiltersProps {
  market: Market;
  value: ParcelFilters;
  onChange: (next: ParcelFilters) => void;
}

const BEDS = [1, 2, 3, 4];

export const LAYER_LABELS: Record<MapLayer, string> = {
  flipScore: 'Flip score',
  renoGap: 'Renovation gap',
  zoningUpside: 'Zoning upside',
};

function toNumber(v: string): number | undefined {
  const n = Number(v.replace(/[$,\s]/g, ''));
  return v.trim() === '' || Number.isNaN(n) ? undefined : n;
}

export function Filters({ market, value, onChange }: FiltersProps) {
  const set = <K extends keyof ParcelFilters>(key: K, v: ParcelFilters[K]) => onChange({ ...value, [key]: v });

  return (
    <aside className="panel filters" aria-label="Filters">
      <h2>Filters</h2>

      <div className="field">
        <label htmlFor="area">Area</label>
        <select id="area" value={value.area} onChange={(e) => set('area', e.target.value)}>
          <option>{market.allLabel}</option>
          {market.areas.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <span className="field-label">Price</span>
        <div className="row-2">
          <label className="mini">
            Min
            <input inputMode="numeric" placeholder="$ any" value={value.minPrice ?? ''} onChange={(e) => set('minPrice', toNumber(e.target.value))} />
          </label>
          <label className="mini">
            Max
            <input inputMode="numeric" placeholder="$ any" value={value.maxPrice ?? ''} onChange={(e) => set('maxPrice', toNumber(e.target.value))} />
          </label>
        </div>
      </div>

      <div className="field">
        <span className="field-label">Bedrooms</span>
        <div className="seg" role="group" aria-label="Minimum bedrooms">
          {BEDS.map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={value.minBeds === b}
              className={value.minBeds === b ? 'on' : ''}
              onClick={() => set('minBeds', value.minBeds === b ? 0 : b)}
            >
              {b}+
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="min-profit">Minimum profit</label>
        <input id="min-profit" inputMode="numeric" placeholder="$ any" value={value.minProfit ?? ''} onChange={(e) => set('minProfit', toNumber(e.target.value))} />
      </div>

      <fieldset>
        <legend>Risk and upside</legend>
        <label className="check">
          <input type="checkbox" checked={value.hideFlood} onChange={(e) => set('hideFlood', e.target.checked)} />
          Hide flood zones
        </label>
        <label className="check">
          <input type="checkbox" checked={value.hideSteepSlope} onChange={(e) => set('hideSteepSlope', e.target.checked)} />
          Hide steep slopes
        </label>
        <label className="check">
          <input type="checkbox" checked={value.extraUnitOnly} onChange={(e) => set('extraUnitOnly', e.target.checked)} />
          Extra unit allowed
        </label>
      </fieldset>

      <fieldset>
        <legend>Map layer</legend>
        {(Object.keys(LAYER_LABELS) as MapLayer[]).map((l) => (
          <label key={l} className="check">
            <input type="radio" name="layer" checked={value.layer === l} onChange={() => set('layer', l)} />
            {LAYER_LABELS[l]}
          </label>
        ))}
      </fieldset>
    </aside>
  );
}
