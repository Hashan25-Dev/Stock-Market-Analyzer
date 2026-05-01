import './StockInfo.css';

function formatNumber(num) {
  if (num == null) return '—';
  if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export default function StockInfo({ data, onAddFavorite, isFavorite }) {
  if (!data) return null;

  const metrics = [
    { label: 'Open', value: data.open },
    { label: 'Previous Close', value: data.previous_close },
    { label: 'Day High', value: data.day_high },
    { label: 'Day Low', value: data.day_low },
    { label: 'Volume', value: data.volume, format: true },
    { label: 'Market Cap', value: data.market_cap, format: true },
    { label: '52W High', value: data.fifty_two_week_high },
    { label: '52W Low', value: data.fifty_two_week_low },
  ];

  return (
    <div className="stock-info glass-card" id="stock-info-card">
      <div className="stock-info-header">
        <div className="stock-info-title">
          <h2>
            {data.name}
            <span className="stock-symbol-badge">{data.symbol}</span>
          </h2>
        </div>
        <div className="stock-price-main">
          <div className="stock-price-value">
            ${data.current_price?.toFixed(2) || '—'}
          </div>
          <div className="stock-price-currency">{data.currency || 'USD'}</div>
        </div>
      </div>

      <div className="stock-info-grid">
        {metrics.map((m) => (
          <div className="info-metric" key={m.label}>
            <div className="info-metric-label">{m.label}</div>
            <div className="info-metric-value">
              {m.format
                ? formatNumber(m.value)
                : m.value != null
                ? m.value.toLocaleString(undefined, { maximumFractionDigits: 2 })
                : '—'}
            </div>
          </div>
        ))}
      </div>

      <div className="stock-info-actions">
        <button
          className={`btn ${isFavorite ? 'btn-danger' : 'btn-primary'} btn-sm`}
          onClick={() => onAddFavorite(data.symbol)}
          id="toggle-favorite-btn"
        >
          {isFavorite ? '★ Remove Favorite' : '☆ Add to Favorites'}
        </button>
      </div>
    </div>
  );
}
