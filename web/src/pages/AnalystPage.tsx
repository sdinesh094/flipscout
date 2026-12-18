import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { askAnalyst } from '../api/client';
import type { AnalystAnswer, Market, ParcelCollection } from '../api/types';
import { MapView } from '../components/MapView';
import { money, num } from '../format';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  answer?: AnalystAnswer;
}

const EMPTY: ParcelCollection = { type: 'FeatureCollection', features: [] };

const SUGGESTIONS =['Which allow an extra unit?', 'Compare the top 2', 'Write a deal memo'];

export function AnalystPage({ market }: { market: Market }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);
  const threadEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([]);
  }, [market.id]);

  useEffect(() => {
    threadEnd.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setInput('');
    setBusy(true);
    setMessages((m) => [...m, { id: nextId.current++, role: 'user', text: q }]);
    try {
      const answer = await askAnalyst(q, market.id);
      setMessages((m) => [...m, { id: nextId.current++, role: 'assistant', text: answer.text, answer }]);
    } catch {
      setMessages((m) => [...m, { id: nextId.current++, role: 'assistant', text: 'Something went wrong. Please try again.' }]);
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void ask(input);
  }

  // The latest answer's results, shown on the map.
  const mapData = useMemo<ParcelCollection>(() => {
    const last = [...messages].reverse().find((m) => m.answer)?.answer;
    return last?.shapes ?? EMPTY;
  }, [messages]);

  return (
    <main className="analyst">
      <section className="panel chat" aria-label="Chat">
        <div className="chat-head">
          <h1>AI deal analyst</h1>
          <span className="muted">Ask in plain English about the {market.name}. Answers use only FlipScout's data.</span>
        </div>

        <div className="thread">
          {messages.length === 0 && (
            <p className="muted">
              Try: "Find 3-bed homes under $600k with at least $80k profit. Skip flood zones."
            </p>
          )}
          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="bubble-user">{m.text}</div>
            ) : (
              <div key={m.id} className="answer">
                {m.answer && (
                  <div className="steps">
                    <span className="steps-title">Steps run</span>
                    {m.answer.steps.map((s, i) => (
                      <div key={s} className="step"><span className="step-n">{i + 1}</span>{s}</div>
                    ))}
                  </div>
                )}
                <p>{m.text}</p>
                {m.answer?.results.map((r) => (
                  <Link key={r.id} to={`/report?address=${encodeURIComponent(r.address)}`} className="result">
                    <span className="stack-2">
                      <strong>{r.address}</strong>
                      <span className="muted sm">{money(r.price)} · {num(r.beds)} bd · {num(r.sqft)} sqft</span>
                    </span>
                    <span className="stack-2 right">
                      <strong className="profit">{money(r.profit)}</strong>
                      <span className="muted sm">Score {num(r.flipScore)}</span>
                    </span>
                  </Link>
                ))}
              </div>
            ),
          )}
          {busy && <p className="muted">Thinking…</p>}
          <div ref={threadEnd} />
        </div>

        <div className="composer">
          <div className="chips">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="chip-btn" onClick={() => void ask(s)} disabled={busy}>
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="ask-row">
            <label htmlFor="ask" className="sr-only">Ask the analyst</label>
            <input id="ask" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about deals, an address or an area…" />
            <button type="submit" className="btn" disabled={busy || !input.trim()}>Ask</button>
          </form>
        </div>
      </section>

      <section className="map-panel tall">
        <MapView center={market.center} zoom={market.zoom} parcels={mapData} label="Matches on the map" />
        <div className="legend">
          <span className="legend-title">Showing {mapData.features.length} matches</span>
        </div>
      </section>
    </main>
  );
}
