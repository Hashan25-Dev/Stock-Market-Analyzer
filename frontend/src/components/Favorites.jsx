import './Favorites.css';

export default function Favorites({ favorites, onLoad, onRemove }) {
  return (
    <div className="favorites-panel glass-card" id="favorites-panel">
      <h3>★ Favorites</h3>

      {favorites.length === 0 ? (
        <div className="favorites-empty">
          <div className="favorites-empty-icon">☆</div>
          <div>No favorites yet. Search a stock and add it!</div>
        </div>
      ) : (
        <div className="favorites-list">
          {favorites.map((fav) => (
            <div className="favorite-item" key={fav.stock_symbol}>
              <div>
                <span className="favorite-symbol">{fav.stock_symbol}</span>
                <div className="favorite-date">
                  Added {new Date(fav.timestamp).toLocaleDateString()}
                </div>
              </div>
              <div className="favorite-actions">
                <button
                  className="favorite-load-btn"
                  onClick={() => onLoad(fav.stock_symbol)}
                >
                  Load
                </button>
                <button
                  className="favorite-remove-btn"
                  onClick={() => onRemove(fav.stock_symbol)}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
