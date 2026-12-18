import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import type { Market, MarketId } from '../api/types';
import { MARKET_LIST } from '../markets';

interface HeaderProps {
  market: Market;
  onMarketChange: (id: MarketId) => void;
}

export function Header({ market, onMarketChange }: HeaderProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  function search(e: FormEvent) {
    e.preventDefault();
    const address = query.trim();
    if (address) navigate(`/report?address=${encodeURIComponent(address)}`);
  }

  return (
    <header className="topbar">
      <Link to="/" className="brand">
        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11l9-7 9 7" />
          <path d="M5 10v10h14V10" />
          <path d="M9 15l2 2 4-4" />
        </svg>
        FlipScout
      </Link>

      <div className="market-switch" role="group" aria-label="Market">
        {MARKET_LIST.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={m.id === market.id}
            className={m.id === market.id ? 'on' : ''}
            onClick={() => onMarketChange(m.id)}
          >
            {m.name}
          </button>
        ))}
      </div>

      <form role="search" className="search" onSubmit={search}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <label htmlFor="address-search" className="sr-only">Search an address</label>
        <input
          id="address-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={market.searchHint}
        />
      </form>

      <nav aria-label="Main" className="nav">
        <NavLink to="/" end>Explore</NavLink>
        <NavLink to="/report">Address report</NavLink>
        <NavLink to="/analyst">AI analyst</NavLink>
      </nav>
    </header>
  );
}
