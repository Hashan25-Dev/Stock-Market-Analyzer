import { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import client from '../api/client';
import LoadingSpinner from './LoadingSpinner';
import './CompareStocks.css';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

export default function CompareStocks() {
  const [symbols, setSymbols] = useState([]);
  const [input, setInput] = useState('');
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addSymbol = () => {
    const sym = input.trim().toUpperCase();
    if (!sym) return;
    if (symbols.includes(sym)) {
      setError(`${sym} is already added`);
      return;
    }
    if (symbols.length >= 5) {
      setError('Maximum 5 symbols for comparison');
      return;
    }
    setSymbols([...symbols, sym]);
    setInput('');
    setError('');
  };

  const removeSymbol = (sym) => {
    setSymbols(symbols.filter((s) => s !== sym));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSymbol();
    }
  };

  const handleCompare = async () => {
    if (symbols.length < 2) {
      setError('Add at least 2 symbols to compare');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await client.post('/api/stocks/compare', {
        symbols,
        period: '3mo',
      });
      // Merge data into unified format for chart
      const comparison = res.data.comparison;
      const allDates = new Set();
      Object.values(comparison).forEach((arr) =>
        arr.forEach((d) => allDates.add(d.date))
      );
      const sortedDates = [...allDates].sort();
      const merged = sortedDates.map((date) => {
        const point = { date };
        Object.entries(comparison).forEach(([sym, arr]) => {
          const match = arr.find((d) => d.date === date);
          point[sym] = match ? match.change_pct : null;
        });
        return point;
      });
      setChartData(merged);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to compare stocks');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="compare-stocks glass-card" id="compare-stocks-card">
      <h3>📊 Compare Stocks</h3>

      <div className="compare-form">
        <input
          type="text"
          className="compare-input"
          placeholder="Add symbol"
          value={input}
          onChange={(e) => setInput(e.target.value.toUpperCase())}
          onKeyDown={handleKeyDown}
          id="compare-input"
        />
        <button className="btn btn-secondary btn-sm" onClick={addSymbol}>
          Add
        </button>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleCompare}
          disabled={symbols.length < 2 || loading}
          id="compare-btn"
        >
          {loading ? 'Comparing...' : 'Compare'}
        </button>
      </div>

      {symbols.length > 0 && (
        <div className="compare-tags">
          {symbols.map((sym, i) => (
            <span key={sym} className="compare-tag" style={{ borderLeft: `3px solid ${COLORS[i]}` }}>
              {sym}
              <button className="compare-tag-remove" onClick={() => removeSymbol(sym)}>
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {error && <div className="search-error" style={{ marginBottom: 12 }}>{error}</div>}

      {loading && <LoadingSpinner text="Comparing stocks..." />}

      {!loading && chartData.length > 0 && (
        <div className="compare-chart-container">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="date"
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(13,13,26,0.95)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  color: '#f1f5f9',
                }}
                formatter={(value) => [`${value?.toFixed(2)}%`]}
              />
              <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
              {symbols.map((sym, i) => (
                <Line
                  key={sym}
                  type="monotone"
                  dataKey={sym}
                  stroke={COLORS[i]}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
