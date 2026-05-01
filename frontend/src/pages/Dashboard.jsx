import { useState, useEffect, useCallback } from 'react';
import client from '../api/client';
import Navbar from '../components/Navbar';
import StockSearch from '../components/StockSearch';
import StockInfo from '../components/StockInfo';
import StockChart from '../components/StockChart';
import CompareStocks from '../components/CompareStocks';
import Favorites from '../components/Favorites';
import LoadingSpinner from '../components/LoadingSpinner';
import './Dashboard.css';

const POPULAR = ['AAPL', 'GOOGL', 'TSLA', 'MSFT', 'AMZN', 'META', 'NVDA'];

export default function Dashboard() {
  const [stockInfo, setStockInfo] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [signals, setSignals] = useState([]);
  const [trend, setTrend] = useState('');
  const [currentSymbol, setCurrentSymbol] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [chartLoading, setChartLoading] = useState(false);

  // Fetch favorites on mount
  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const res = await client.get('/api/favorites/');
      setFavorites(res.data);
    } catch {
      // silently fail if not authenticated yet
    }
  };

  const searchStock = useCallback(async (symbol) => {
    setSearchLoading(true);
    setStockInfo(null);
    setHistoricalData([]);
    setSignals([]);
    setTrend('');
    setCurrentSymbol(symbol);

    try {
      // Fetch info and historical in parallel
      const [infoRes, histRes] = await Promise.all([
        client.get(`/api/stocks/search?symbol=${symbol}`),
        client.get(`/api/stocks/historical?symbol=${symbol}&period=1mo&interval=1d`),
      ]);
      setStockInfo(infoRes.data);
      setHistoricalData(histRes.data.data);
      setSignals(histRes.data.signals);
      setTrend(histRes.data.trend);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to fetch stock data');
    } finally {
      setSearchLoading(false);
    }
  }, []);

  const handlePeriodChange = async (period, interval) => {
    if (!currentSymbol) return;
    setChartLoading(true);
    try {
      const res = await client.get(
        `/api/stocks/historical?symbol=${currentSymbol}&period=${period}&interval=${interval}`
      );
      setHistoricalData(res.data.data);
      setSignals(res.data.signals);
      setTrend(res.data.trend);
    } catch (err) {
      console.error('Failed to fetch historical data', err);
    } finally {
      setChartLoading(false);
    }
  };

  const toggleFavorite = async (symbol) => {
    const isFav = favorites.some((f) => f.stock_symbol === symbol);
    try {
      if (isFav) {
        await client.delete(`/api/favorites/${symbol}`);
      } else {
        await client.post('/api/favorites/', { symbol });
      }
      fetchFavorites();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update favorites');
    }
  };

  const removeFavorite = async (symbol) => {
    try {
      await client.delete(`/api/favorites/${symbol}`);
      fetchFavorites();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to remove favorite');
    }
  };

  const isFavorite = (symbol) => favorites.some((f) => f.stock_symbol === symbol);

  return (
    <div className="dashboard" id="dashboard-page">
      <Navbar favoritesCount={favorites.length} />

      <div className="dashboard-content">
        <StockSearch onSearch={searchStock} loading={searchLoading} />

        {!stockInfo && !searchLoading && (
          <div className="dashboard-welcome glass-card">
            <span className="dashboard-welcome-icon">📈</span>
            <h2>Start Analyzing Stocks</h2>
            <p>
              Search for any stock symbol to view real-time prices, interactive charts
              with technical indicators, and buy/sell signals.
            </p>
            <div className="dashboard-popular">
              {POPULAR.map((sym) => (
                <button
                  key={sym}
                  className="popular-chip"
                  onClick={() => searchStock(sym)}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>
        )}

        {searchLoading && <LoadingSpinner text="Fetching stock data..." />}

        {stockInfo && (
          <div className="dashboard-grid animate-fade-in">
            <div className="dashboard-main">
              <StockInfo
                data={stockInfo}
                onAddFavorite={toggleFavorite}
                isFavorite={isFavorite(stockInfo.symbol)}
              />

              <StockChart
                historicalData={historicalData}
                signals={signals}
                trend={trend}
                symbol={currentSymbol}
                onPeriodChange={handlePeriodChange}
                loading={chartLoading}
              />

              <CompareStocks />
            </div>

            <div className="dashboard-sidebar">
              <Favorites
                favorites={favorites}
                onLoad={searchStock}
                onRemove={removeFavorite}
              />
            </div>
          </div>
        )}

        {!stockInfo && !searchLoading && favorites.length > 0 && (
          <div className="dashboard-grid" style={{ marginTop: 24 }}>
            <div />
            <Favorites
              favorites={favorites}
              onLoad={searchStock}
              onRemove={removeFavorite}
            />
          </div>
        )}
      </div>
    </div>
  );
}
