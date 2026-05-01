import { useState } from 'react';
import './StockSearch.css';

export default function StockSearch({ onSearch, loading }) {
  const [symbol, setSymbol] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = symbol.trim().toUpperCase();
    if (!trimmed) {
      setError('Please enter a stock symbol');
      return;
    }
    setError('');
    onSearch(trimmed);
  };

  return (
    <form className="stock-search" onSubmit={handleSubmit} id="stock-search-form">
      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Search stock symbol (e.g., AAPL, GOOGL, TSLA)"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          id="stock-search-input"
        />
        <button
          type="submit"
          className="search-btn"
          disabled={loading}
          id="stock-search-btn"
        >
          {loading ? 'Searching...' : 'Analyze'}
        </button>
      </div>
      {error && <div className="search-error">{error}</div>}
    </form>
  );
}
