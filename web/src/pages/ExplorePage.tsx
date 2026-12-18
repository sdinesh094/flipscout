import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { defaultFilters, getParcels } from '../api/client';
import type { Market, ParcelCollection, ParcelFilters } from '../api/types';
import { DealsTable } from '../components/DealsTable';
import { Filters, LAYER_LABELS } from '../components/Filters';
import { LAYER_COLORS, MapView } from '../components/MapView';
import { money, num } from '../format';

const EMPTY: ParcelCollection = { type: 'FeatureCollection', features: [] };

export function ExplorePage({ market }: { market: Market }) {
  const [filters, setFilters] = useState<ParcelFilters>(() => defaultFilters(market.id));
  const [parcels, setParcels] = useState<ParcelCollection>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // New market: reset filters and selection.
  useEffect(() => {
    setFilters(defaultFilters(market.id));
    setSelectedId(null);
  }, [market.id]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getParcels(market.id, filters).then((fc) => {
      if (cancelled) return;
      setParcels(fc);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [market.id, filters]);

  const deals = useMemo(
    () =>
      parcels.features
        .map((f) => f.properties)
        .sort((a, b) => (b.profit ?? -Infinity) - (a.profit ?? -Infinity))
        .slice(0, 8),
    [parcels],
  );

  const selected = parcels.features.find((f) => f.properties.id === selectedId)?.properties ?? null;

  return (
    <main className="explore">
      <Filters market={market} value={filters} onChange={setFilters} />

      <section className="map-panel">
        <MapView
          center={market.center}
          zoom={market.zoom}
          parcels={parcels}
          layer={filters.layer}
          selectedId={selectedId}
          onSelect={setSelectedId}
          label={`Map of ${market.name}`}
        />

        <span className="sample-badge">Sample data</span>

        <div className="legend">
          <span className="legend-title">{LAYER_LABELS[filters.layer]}</span>
          <div className="legend-bar" style={{ background: `linear-gradient(90deg, ${LAYER_COLORS.low}, ${LAYER_COLORS.mid}, ${LAYER_COLORS.high})` }} />
          <div className="legend-ends">
            <span>Low</span>
            <span>High</span>
          </div>
        </div>

        {selected && (
          <div className="selected-card">
            <button type="button" className="close" aria-label="Close" onClick={() => setSelectedId(null)}>
              ×
            </button>
            <strong>{selected.address}</strong>
            <span className="muted">
              {selected.area}, {market.state} · {num(selected.beds)} bd · {num(selected.sqft)} sqft
            </span>
            <div className="kv"><span>Price</span><strong>{money(selected.price)}</strong></div>
            <div className="kv"><span>Est. profit</span><strong className="profit">{money(selected.profit)}</strong></div>
            <div className="kv"><span>Flip score</span><strong>{num(selected.flipScore)}</strong></div>
            <Link to={`/report?address=${encodeURIComponent(selected.address)}`}>Open full report →</Link>
          </div>
        )}
      </section>

      <aside className="panel deals" aria-label="Top deals">
        <div>
          <h2>Top deals in view</h2>
          <span className="muted">
            {loading ? 'Loading…' : `${parcels.features.length} homes match · sorted by est. profit`}
          </span>
        </div>
        <DealsTable rows={deals} selectedId={selectedId} onSelect={setSelectedId} />
        <Link to="/analyst" className="btn btn-outline">Ask the AI analyst about these</Link>
        <p className="fine">Estimates only. Not an appraisal or financial advice.</p>
      </aside>
    </main>
  );
}
