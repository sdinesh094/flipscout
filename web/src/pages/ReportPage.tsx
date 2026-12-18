import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getReport } from '../api/client';
import type { IssueStatus, Market, ParcelCollection, PropertyReport, Verdict } from '../api/types';
import { MapView } from '../components/MapView';
import { money, num, pct, text, yesNo } from '../format';

const VERDICT_CLASS: Record<Verdict, string> = { Strong: 'chip-ok', Maybe: 'chip-watch', Pass: 'chip-risk' };
const STATUS: Record<IssueStatus, { label: string; cls: string }> = {
  ok: { label: 'OK', cls: 'chip-ok' },
  watch: { label: 'Watch', cls: 'chip-watch' },
  risk: { label: 'Risk', cls: 'chip-risk' },
};

const EMPTY: ParcelCollection = { type: 'FeatureCollection', features: [] };

export function ReportPage({ market }: { market: Market }) {
  const [params] = useSearchParams();
  const address = params.get('address') ?? '';
  const [report, setReport] = useState<PropertyReport | null>(null);

  useEffect(() => {
    if (!address) {
      setReport(null);
      return;
    }
    let cancelled = false;
    setReport(null);
    getReport(address, market.id).then((r) => {
      if (!cancelled) setReport(r);
    });
    return () => {
      cancelled = true;
    };
  }, [address, market.id]);

  const pin = useMemo<ParcelCollection>(() => {
    if (!report?.location) return EMPTY;
    const [lng, lat] = report.location;
    const d = 0.0003;
    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            id: 'report', address: report.address, area: '', beds: null, sqft: null, price: null, profit: null,
            flipScore: report.valuation.flipScore, renoGap: null, zoningUpside: null,
            inFloodZone: false, steepSlope: false, extraUnitAllowed: null,
          },
          geometry: { type: 'Polygon', coordinates: [[[lng - d, lat - d], [lng + d, lat - d], [lng + d, lat + d], [lng - d, lat + d], [lng - d, lat - d]]] },
        },
      ],
    };
  }, [report]);

  if (!address) {
    return (
      <main className="page narrow">
        <div className="panel empty">
          <h1>Address report</h1>
          <p>Search an address in the bar above, or pick a home on the map.</p>
          <Link to="/" className="btn">Go to the map</Link>
        </div>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="page">
        <p className="muted">Building the report for {address}…</p>
      </main>
    );
  }

  const v = report.valuation;

  return (
    <main className="page">
      {!report.isSample && (
        <div className="notice">
          The data pipeline isn't connected yet, so this address has no numbers. Pick a sample parcel on the map to see a filled-in report.
        </div>
      )}

      <div className="report-head">
        <div className="stack-6">
          <Link to="/">← Back to map</Link>
          <h1>{report.address}</h1>
          <span className="muted lg">
            {report.cityLine} · Parcel {text(report.parcelId)} · Zoning {text(report.zoning)}
          </span>
        </div>
        <div className="actions">
          <span className={`chip chip-lg ${report.verdict ? VERDICT_CLASS[report.verdict] : 'chip-none'}`}>
            {report.verdict ? `Verdict: ${report.verdict}` : 'Verdict pending'}
          </span>
          <button type="button" className="btn btn-outline">Save</button>
          <button type="button" className="btn">Download deal memo</button>
        </div>
      </div>

      <div className="kpis">
        <div className="kpi"><span>Value now</span><strong>{money(v.valueNow)}</strong><small>Range {money(v.valueLow)} – {money(v.valueHigh)}</small></div>
        <div className="kpi"><span>Value after renovation</span><strong>{money(v.arv)}</strong><small>From renovated comps</small></div>
        <div className="kpi"><span>Renovation cost</span><strong>{money(v.renoCost)}</strong><small>{text(v.renoScope)} scope</small></div>
        <div className="kpi kpi-dark"><span>Est. profit, after all costs</span><strong>{money(v.profit)}</strong><small>{pct(v.returnPct)} return · {num(v.months)} months</small></div>
        <div className="kpi"><span>Flip score</span><strong>{num(v.flipScore)}</strong><small>0 to 100</small></div>
      </div>

      <div className="two-col">
        <div className="col-main">
          <section className="panel">
            <h2 className="with-icon">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0A7F5A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
              </svg>
              AI summary
            </h2>
            <p className="lead">{report.summary ?? 'The AI summary will appear here once the analyst API is connected. It is written only from the facts on this page.'}</p>
            <span className="fine">Sources: {report.sources.join(', ')}</span>
          </section>

          <section className="panel">
            <h2>Property basics</h2>
            <div className="basics">
              {report.basics.map((b) => (
                <div key={b.label}><span>{b.label}</span><strong>{text(b.value)}</strong></div>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2>Profit breakdown</h2>
            <div className="table-wrap">
              <table className="t">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '50%' }}>Item</th>
                    <th scope="col" style={{ width: '22%' }}>Amount</th>
                    <th scope="col" style={{ width: '28%' }}>Basis</th>
                  </tr>
                </thead>
                <tbody>
                  {report.breakdown.map((line) => (
                    <tr key={line.label}>
                      <th scope="row">{line.label}</th>
                      <td>{money(line.amount)}</td>
                      <td className="muted">{line.basis}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">Profit</th>
                    <td className="profit">{money(v.profit)}</td>
                    <td className="muted">{pct(v.returnPct)} return</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <section className="panel">
            <h2>Condition</h2>
            <ul className="kv-list">
              {report.condition.map((c) => (
                <li key={c.label}><span>{c.label}</span><strong>{text(c.value)}</strong></li>
              ))}
            </ul>
          </section>
        </div>

        <div className="col-side">
          <section className="mini-map">
            <MapView
              center={report.location ?? market.center}
              zoom={report.location ? 17 : 11}
              parcels={pin}
              selectedId="report"
              label="Parcel location"
            />
          </section>

          <section className="panel">
            <h2>Upside potential</h2>
            <ul className="kv-list">
              {report.upside.map((u) => (
                <li key={u.label}><span>{u.label}</span><strong>{text(u.value)}</strong></li>
              ))}
            </ul>
          </section>

          <section className="panel">
            <h2>Issues</h2>
            <ul className="kv-list">
              {report.issues.map((i) => (
                <li key={i.label}>
                  <span>{i.label}</span>
                  <span className={`chip ${i.status ? STATUS[i.status].cls : 'chip-none'}`}>
                    {i.status ? STATUS[i.status].label : 'Not checked'}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="panel">
        <h2>Comparable sales</h2>
        <div className="table-wrap">
          <table className="t" style={{ minWidth: 640 }}>
            <thead>
              <tr>
                <th scope="col" style={{ width: '34%' }}>Address</th>
                <th scope="col" style={{ width: '14%' }}>Sold</th>
                <th scope="col" style={{ width: '16%' }}>Price</th>
                <th scope="col" style={{ width: '12%' }}>$ / sqft</th>
                <th scope="col" style={{ width: '12%' }}>Distance</th>
                <th scope="col" style={{ width: '12%' }}>Renovated</th>
              </tr>
            </thead>
            <tbody>
              {report.comps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="muted">Comps will appear once sales data is loaded.</td>
                </tr>
              ) : (
                report.comps.map((c) => (
                  <tr key={c.address}>
                    <th scope="row">{c.address}</th>
                    <td>{text(c.soldDate)}</td>
                    <td>{money(c.price)}</td>
                    <td>{money(c.pricePerSqft)}</td>
                    <td>{num(c.distanceMi, ' mi')}</td>
                    <td>{yesNo(c.renovated)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="fine">Estimates only, from public records and a statistical model. Not an appraisal, inspection or financial advice.</p>
    </main>
  );
}
