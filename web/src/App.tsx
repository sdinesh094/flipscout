import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import type { MarketId } from './api/types';
import { Header } from './components/Header';
import { MARKETS } from './markets';
import { AnalystPage } from './pages/AnalystPage';
import { ExplorePage } from './pages/ExplorePage';
import { ReportPage } from './pages/ReportPage';

const STORAGE_KEY = 'flipscout.market';

function initialMarket(): MarketId {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'seattle' || saved === 'bay') return saved;
  } catch {
    // Storage can be blocked; fall back to the default.
  }
  return 'seattle';
}

export default function App() {
  const [marketId, setMarketId] = useState<MarketId>(initialMarket);
  const market = MARKETS[marketId];

  function changeMarket(id: MarketId) {
    setMarketId(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Ignore: the choice just won't be remembered.
    }
  }

  return (
    <BrowserRouter>
      <div className="app">
        <Header market={market} onMarketChange={changeMarket} />
        <Routes>
          <Route path="/" element={<ExplorePage market={market} />} />
          <Route path="/report" element={<ReportPage market={market} />} />
          <Route path="/analyst" element={<AnalystPage market={market} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
