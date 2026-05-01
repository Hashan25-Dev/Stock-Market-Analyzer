# 📈 Stock Market Analyzer

A modern, full-stack stock analysis web application with JWT authentication, real-time data from Yahoo Finance, interactive charts, technical indicators, and user-specific favorites.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Recharts, React Router v6 |
| Backend | FastAPI (Python) |
| Database | MongoDB |
| Auth | JWT + bcrypt |
| Data | yfinance, Pandas, NumPy |

## Prerequisites

- **Python 3.10+** (with pip)
- **Node.js 18+** (with npm)
- **MongoDB** running on `localhost:27017` (default)

## Quick Start

### 1. Clone & Setup Backend

```bash
cd backend
pip install -r requirements.txt
```

### 2. Setup Frontend

```bash
cd frontend
npm install
```

### 3. Start MongoDB

Make sure MongoDB is running locally. Default connection: `mongodb://localhost:27017`

### 4. Run the App

**Option A — One click:**
```
Double-click run.bat
```

**Option B — Manual:**
```bash
# Terminal 1 — Backend
cd backend
uvicorn main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend
npm run dev
```

### 5. Open the App

- **Frontend**: http://localhost:5173
- **API Docs**: http://localhost:8000/docs

## Features

### Authentication
- User registration & login
- JWT access & refresh tokens
- bcrypt password hashing
- Protected routes & API endpoints

### Stock Analysis
- Search any stock ticker (AAPL, GOOGL, TSLA, etc.)
- Real-time price, open, close, high, low, volume, market cap
- Interactive charts with date range filters (1D, 1W, 1M, 3M, 6M, 1Y, 5Y)

### Technical Indicators
- SMA (20, 50) — Simple Moving Average
- EMA (12, 26) — Exponential Moving Average
- Trend detection (Uptrend / Downtrend / Sideways)
- Buy/Sell signals via SMA crossover strategy

### Compare Stocks
- Compare up to 5 stocks on normalized % change chart

### Favorites
- Save/remove favorite stocks (per user)
- Quick-load from favorites panel

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, get JWT tokens |
| POST | `/api/auth/refresh` | ❌ | Refresh access token |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/stocks/search?symbol=AAPL` | ❌ | Stock info |
| GET | `/api/stocks/historical?symbol=AAPL&period=1mo` | ❌ | Historical + indicators |
| POST | `/api/stocks/compare` | ❌ | Compare stocks |
| GET | `/api/favorites/` | ✅ | List favorites |
| POST | `/api/favorites/` | ✅ | Add favorite |
| DELETE | `/api/favorites/{symbol}` | ✅ | Remove favorite |

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and customize:

```
MONGO_URI=mongodb://localhost:27017
JWT_SECRET=your-secret-key
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
```

## Folder Structure

```
Stock Analyser/
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── requirements.txt
│   ├── auth/          (routes, models, utils, dependencies)
│   ├── stocks/        (routes, models, analysis)
│   └── favorites/     (routes, models)
├── frontend/
│   ├── src/
│   │   ├── api/       (Axios client)
│   │   ├── context/   (AuthContext)
│   │   ├── components/ (Navbar, StockSearch, StockChart, etc.)
│   │   └── pages/     (Login, Signup, Dashboard)
│   └── index.html
├── run.bat
└── README.md
```
