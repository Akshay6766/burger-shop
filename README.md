# Burger Shop POS

Café billing Point of Sale — React + TypeScript frontend, Go backend, SQLite database. Yellow / red / white theme.

## Prerequisites

- [Go](https://go.dev/dl/) 1.22+
- [Node.js](https://nodejs.org/) 18+ (includes npm)
- CGO enabled (required for SQLite on Windows — default with Go installer)

## Push to GitHub

Repository: [github.com/akshay6766/burger-shop](https://github.com/akshay6766/burger-shop)

```powershell
# One-time: log in to GitHub
gh auth login

# Create the remote repo and push (from project root)
cd C:\Users\6766s\burger-shop
gh repo create burger-shop --public --source=. --remote=origin --push
```

If the repo already exists on GitHub:

```powershell
git remote add origin https://github.com/akshay6766/burger-shop.git
git push -u origin main
```

## Quick start (localhost)

Open **two terminals** from the project root.

### 1. Backend (port 8080)

```powershell
cd backend
go mod tidy
go run .
```

API: http://localhost:8080/api/health

### 2. Frontend (port 5173)

```powershell
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

The Vite dev server proxies `/api` to the Go backend.

Or use helper scripts:

```powershell
.\scripts\start-backend.ps1
.\scripts\start-frontend.ps1
```

## Stack

| Layer    | Tech                                      |
|----------|-------------------------------------------|
| Frontend | React 18, TypeScript, Vite                |
| Backend  | Go (`net/http`), SQLite (`go-sqlite3`)    |
| Theme    | Yellow `#ffc107`, red `#d32f2f`, white    |

## API

- `GET /api/health` — health check
- `GET /api/menu` — categories + 20 menu items
- `GET /api/token/next` — next token number (peek)
- `POST /api/orders` — confirm order, assign token, store in DB, return receipt text

## Features (from requirements)

- Category tabs, search, touch-friendly cards (44px+ targets)
- Cart +/- / remove / clear with confirmation
- Real-time totals, token display, order confirm before print
- Thermal-style receipt (32-char lines) via browser print
- Cart + theme in `localStorage`; tokens persisted in SQLite via API
- Keyboard: `/` search, `F9` print, `Esc` clear cart
- Dark (default) and light themes
- Placeholder modules for Admin, Sales Report, Menu Management

## Data

SQLite file: `backend/data/pos.db` (created on first run).
