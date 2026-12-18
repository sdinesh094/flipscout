import type { ParcelSummary } from '../api/types';
import { money, num } from '../format';

interface DealsTableProps {
  rows: ParcelSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function DealsTable({ rows, selectedId, onSelect }: DealsTableProps) {
  if (rows.length === 0) return <p className="muted">No homes match these filters.</p>;

  return (
    <div className="table-wrap">
      <table className="t">
        <thead>
          <tr>
            <th scope="col" style={{ width: '50%' }}>Home</th>
            <th scope="col" style={{ width: '25%' }}>Price</th>
            <th scope="col" style={{ width: '25%' }}>Profit</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className={p.id === selectedId ? 'sel' : ''}>
              <th scope="row">
                <button type="button" className="link-btn" onClick={() => onSelect(p.id)}>
                  {p.address}
                </button>
                <div className="sub">
                  {p.area} · {num(p.beds)} bd · {num(p.sqft)} sqft
                </div>
              </th>
              <td>{money(p.price)}</td>
              <td className="profit">{money(p.profit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
