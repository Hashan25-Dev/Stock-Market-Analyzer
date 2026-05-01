import { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot,
  Legend,
} from 'recharts';
import './StockChart.css';

const PERIODS = [
  { label: '1D', value: '1d', interval: '5m' },
  { label: '1W', value: '5d', interval: '15m' },
  { label: '1M', value: '1mo', interval: '1d' },
  { label: '3M', value: '3mo', interval: '1d' },
  { label: '6M', value: '6mo', interval: '1d' },
  { label: '1Y', value: '1y', interval: '1wk' },
  { label: '5Y', value: '5y', interval: '1mo' },
];

// Periods that use intraday intervals (data includes time)
const INTRADAY_PERIODS = new Set(['1d', '5d']);

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/**
 * Format x-axis tick labels smartly based on the active period.
 * Intraday (1D, 1W): show time "10:35"
 * Daily+:           show compact date "Apr 13"
 */
function formatTickLabel(dateStr, period) {
  if (!dateStr) return '';

  if (INTRADAY_PERIODS.has(period)) {
    // dateStr looks like "2026-04-30 10:35" — extract just HH:MM
    const timePart = dateStr.split(' ')[1];
    return timePart || dateStr;
  }

  // dateStr looks like "2026-04-13" — show "Apr 13"
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const monthIdx = parseInt(parts[1], 10) - 1;
    return `${MONTH_NAMES[monthIdx]} ${parseInt(parts[2], 10)}`;
  }
  return dateStr;
}

/**
 * Format tooltip header: show full datetime for intraday, date for daily+
 */
function formatTooltipDate(dateStr, period) {
  if (!dateStr) return '';

  if (INTRADAY_PERIODS.has(period)) {
    // "2026-04-30 10:35" → "Apr 30, 10:35"
    const [datePart, timePart] = dateStr.split(' ');
    if (datePart && timePart) {
      const parts = datePart.split('-');
      const monthIdx = parseInt(parts[1], 10) - 1;
      return `${MONTH_NAMES[monthIdx]} ${parseInt(parts[2], 10)}, ${timePart}`;
    }
    return dateStr;
  }

  // "2026-04-13" → "Apr 13, 2026"
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const monthIdx = parseInt(parts[1], 10) - 1;
    return `${MONTH_NAMES[monthIdx]} ${parseInt(parts[2], 10)}, ${parts[0]}`;
  }
  return dateStr;
}

function CustomTooltip({ active, payload, label, period }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0]?.payload;
  if (!data) return null;

  return (
    <div
      style={{
        background: 'rgba(13, 13, 26, 0.95)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '10px',
        padding: '12px 16px',
        fontSize: '0.82rem',
        color: '#f1f5f9',
        boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 6, color: '#818cf8' }}>
        {formatTooltipDate(label, period)}
      </div>
      <div>Open: <b>${data.open}</b></div>
      <div>High: <b>${data.high}</b></div>
      <div>Low: <b>${data.low}</b></div>
      <div>Close: <b>${data.close}</b></div>
      <div style={{ color: '#64748b' }}>Vol: {data.volume?.toLocaleString()}</div>
    </div>
  );
}

export default function StockChart({
  historicalData,
  signals,
  trend,
  symbol,
  onPeriodChange,
  loading,
}) {
  const [activePeriod, setActivePeriod] = useState('1mo');
  const [showSMA20, setShowSMA20] = useState(true);
  const [showSMA50, setShowSMA50] = useState(false);
  const [showEMA12, setShowEMA12] = useState(false);
  const [showEMA26, setShowEMA26] = useState(false);

  const handlePeriodClick = (p) => {
    setActivePeriod(p.value);
    onPeriodChange(p.value, p.interval);
  };

  if (!historicalData || historicalData.length === 0) return null;

  const isIntraday = INTRADAY_PERIODS.has(activePeriod);

  const trendBadgeClass =
    trend === 'Uptrend'
      ? 'badge-success'
      : trend === 'Downtrend'
      ? 'badge-danger'
      : 'badge-warning';

  return (
    <div className="stock-chart glass-card" id="stock-chart-card">
      <div className="chart-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h3>{symbol} Price Chart</h3>
          <div className="chart-trend">
            <span className={`badge ${trendBadgeClass}`}>{trend}</span>
          </div>
        </div>

        <div className="chart-filters">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              className={`filter-btn ${activePeriod === p.value ? 'active' : ''}`}
              onClick={() => handlePeriodClick(p)}
              disabled={loading}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-toggles">
        <button className={`toggle-btn ${showSMA20 ? 'active' : ''}`} onClick={() => setShowSMA20(!showSMA20)}>SMA 20</button>
        <button className={`toggle-btn ${showSMA50 ? 'active' : ''}`} onClick={() => setShowSMA50(!showSMA50)}>SMA 50</button>
        <button className={`toggle-btn ${showEMA12 ? 'active' : ''}`} onClick={() => setShowEMA12(!showEMA12)}>EMA 12</button>
        <button className={`toggle-btn ${showEMA26 ? 'active' : ''}`} onClick={() => setShowEMA26(!showEMA26)}>EMA 26</button>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={historicalData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
              tickLine={false}
              tickFormatter={(val) => formatTickLabel(val, activePeriod)}
              interval={isIntraday ? Math.floor(historicalData.length / 8) : undefined}
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
              tickLine={false}
              width={60}
            />
            <Tooltip content={<CustomTooltip period={activePeriod} />} />
            <Legend
              wrapperStyle={{ fontSize: '0.78rem', color: '#94a3b8' }}
            />

            <Area
              type="monotone"
              dataKey="close"
              stroke="#6366f1"
              strokeWidth={2}
              fill="url(#colorClose)"
              name="Close"
              dot={false}
              activeDot={{ r: 5, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
            />

            {showSMA20 && (
              <Line type="monotone" dataKey="sma_20" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="SMA 20" strokeDasharray="4 2" />
            )}
            {showSMA50 && (
              <Line type="monotone" dataKey="sma_50" stroke="#10b981" strokeWidth={1.5} dot={false} name="SMA 50" strokeDasharray="4 2" />
            )}
            {showEMA12 && (
              <Line type="monotone" dataKey="ema_12" stroke="#ec4899" strokeWidth={1.5} dot={false} name="EMA 12" />
            )}
            {showEMA26 && (
              <Line type="monotone" dataKey="ema_26" stroke="#06b6d4" strokeWidth={1.5} dot={false} name="EMA 26" />
            )}

            {/* Buy/Sell signal markers */}
            {signals?.map((sig, i) => (
              <ReferenceDot
                key={`signal-${i}`}
                x={sig.date}
                y={sig.price}
                r={6}
                fill={sig.type === 'BUY' ? '#10b981' : '#ef4444'}
                stroke="#fff"
                strokeWidth={2}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {signals && signals.length > 0 && (
        <div className="chart-signals">
          {signals.map((sig, i) => (
            <span
              key={i}
              className={`signal-badge ${sig.type === 'BUY' ? 'signal-buy' : 'signal-sell'}`}
            >
              {sig.type === 'BUY' ? '▲' : '▼'} {sig.type} @ ${sig.price.toFixed(2)} ({sig.date})
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
