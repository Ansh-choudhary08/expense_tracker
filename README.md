# Expense Tracker (Full-Stack React + Express + MongoDB)

A full-stack personal Expense Tracker single-page application built with React, Vite, Express, and MongoDB. Each user signs in with cookie-based JWT authentication and sees only their own expenses stored in MongoDB, while keeping theme and currency preferences saved locally in the browser.

## Features

- **User Authentication**: Registration, login, logout, and session persistence (`/api/auth/me`) using `httpOnly` JWT cookies.
- **Per-User Data Isolation**: Every expense query, update, delete, bulk import, and clear-all operation is scoped to the authenticated user's `req.userId`.
- **First-User Sample Seeding**: Newly registered accounts automatically receive 4 sample expenses on the server.
- **Rate Limiting**: `express-rate-limit` protects `/api/auth/login` and `/api/auth/register` against brute-force attempts.
- **Full Expense CRUD**: Create, read, update (in-place with `updatedAt` timestamp), and delete expenses with confirmation dialogs.
- **Client & Server Validation**: Shared validation rules (`src/utils/validation.js`) enforce non-empty titles, positive amounts, valid `CATEGORIES`, and strict `YYYY-MM-DD` dates.
- **Live Search, Filter & Sort**: Derived with `useMemo`—search by title or note, filter by month, category, and date range, and sort by date, amount, or title (ascending/descending).
- **Live Summary Panel**: Displays total spent, expense count, and per-category breakdown bars that update live with active filters.
- **Currency & Theme Settings**: Configurable currency symbol (default `₹`, formatted via `Intl.NumberFormat`) and Light/Dark mode persisted in `localStorage`.
- **CSV Export & Import**: Download all expenses as `expenses.csv` or upload a CSV file to `/api/expenses/bulk` for server-side validation, returning imported and skipped row counts.
- **Clear All Data**: Confirmed action that deletes only the logged-in user's expenses.
- **Accessibility & UX**: Inline field errors, `aria-*` attributes on forms/dialogs/toasts, `Enter` to submit, `Escape` to cancel editing or close dialogs, and toast notifications.

## Tech Stack

| Layer | Library | Purpose |
| --- | --- | --- |
| Frontend | `react`, `react-dom` | Component UI, hooks (`useReducer`, `useMemo`, `useCallback`, `useContext`) |
| Build Tool | `vite`, `@vitejs/plugin-react` | Dev server with `/api` proxy and production bundling |
| Backend | `express` | REST API routing and middleware pipeline |
| Database | `mongoose` | MongoDB ODM, schemas, validation, and compound indexing |
| Auth & Passwords | `jsonwebtoken`, `bcryptjs`, `cookie-parser` | JWT signing/verification, bcrypt hashing (cost 12), and cookie parsing |
| Security | `helmet`, `cors`, `express-rate-limit` | Security headers, credentialed CORS, and auth rate limiting |
| Config & Dev | `dotenv`, `concurrently` | `.env` loading and running client + server together |
| Testing & Lint | `vitest`, `jsdom`, `supertest`, `mongodb-memory-server`, `oxlint` | Client/server unit & integration tests and fast linting |

## Prerequisites

- **Node.js**: v20+ (tested on Node v22.19.0) and **npm** v10+
- **MongoDB**: Local MongoDB Community Server (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

## Setup

### 1. Backend

```bash
cd expense-tracker/backend
npm install
cp .env.example .env
# Edit .env to set MONGODB_URI and JWT_SECRET
npm run dev
```

### 2. Frontend

```bash
cd expense-tracker/frontend
npm install
cp .env.example .env
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000` (proxied automatically from `/api` by Vite)

## Environment Variables

### `backend/.env`

| Variable | Required | Default / Example | Description |
| --- | --- | --- | --- |
| `MONGODB_URI` | Yes | `mongodb://127.0.0.1:27017/expense-tracker` | MongoDB connection string |
| `JWT_SECRET` | Yes | `replace-with-a-long-random-secret` | Secret key used to sign and verify JWTs |
| `PORT` | No | `5000` | Port for the Express API server |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Allowed CORS origin for credentialed requests |

### `frontend/.env`

| Variable | Required | Default / Example | Description |
| --- | --- | --- | --- |
| `VITE_API_PROXY_TARGET` | No | `http://localhost:5000` | Target backend URL for Vite's `/api` dev proxy |

## Scripts

### `backend/`

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `node --watch index.js` | Starts the Express API server with file watching |
| `npm start` | `node index.js` | Starts the Express API server in production mode |
| `npm test` | `vitest run` | Runs backend API & isolation tests |
| `npm run lint` | `oxlint` | Runs oxlint on backend files |

### `frontend/`

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `vite` | Starts the Vite React dev server |
| `npm run build` | `vite build` | Builds the production frontend bundle into `dist/` |
| `npm run preview` | `vite preview` | Previews the production frontend build |
| `npm test` | `vitest run` | Runs frontend unit tests |
| `npm run lint` | `oxlint` | Runs oxlint on frontend files |

## Project Structure

```text
expense-tracker/
├── .gitignore                        # Root gitignore for logs, node_modules, dist, and .env files
├── README.md                         # Project documentation
├── backend/                          # Standalone Express + Mongoose API
│   ├── .env.example                  # Sample environment variables for the backend
│   ├── .gitignore                    # Backend gitignore (node_modules, .env, logs)
│   ├── package.json                  # Backend dependencies and scripts
│   ├── db.js                         # Mongoose connection helper
│   ├── index.js                      # Express app setup, Helmet, CORS, routes, error handler
│   ├── middleware/
│   │   └── auth.js                   # Verifies httpOnly JWT cookie and sets req.userId
│   ├── models/
│   │   ├── Expense.js                # Expense schema with { user: 1, date: -1 } index
│   │   └── User.js                   # User schema (unique lowercase email, passwordHash)
│   ├── routes/
│   │   ├── auth.js                   # Register, login, logout, and /me routes with rate limiting
│   │   └── expenses.js               # Auth-protected CRUD, bulk CSV import, and clear-all routes
│   ├── tests/
│   │   └── api.test.js               # Supertest + mongodb-memory-server API & isolation tests
│   └── utils/
│       ├── constants.js              # Expense categories enum
│       ├── seedExpenses.js           # Seeds 4 sample expenses for newly registered users
│       └── validation.js             # Server-side expense & date validation
└── frontend/                         # Standalone React + Vite SPA
    ├── .env.example                  # Sample environment variables for the frontend
    ├── .gitignore                    # Frontend gitignore (node_modules, dist, .env, logs)
    ├── .oxlintrc.json                # oxlint configuration
    ├── index.html                    # Root HTML entry point
    ├── package.json                  # Frontend dependencies and scripts
    ├── vite.config.js                # Vite config with /api proxy and Vitest jsdom setup
    └── src/
        ├── App.jsx                   # Main application shell, auth gate, filtering, and modals
        ├── index.css                 # Light/dark theme variables and responsive styles
        ├── main.jsx                  # React root wrapped in AuthProvider
        ├── api/
        │   └── client.js             # Fetch wrapper with credentials: 'include' and JSON errors
        ├── components/
        │   ├── ConfirmDialog.jsx     # Accessible modal confirmation dialog
        │   ├── EmptyState.jsx        # Empty / no-matching-results state
        │   ├── ExpenseForm.jsx       # Add/edit expense form with inline validation
        │   ├── ExpenseItem.jsx       # Single expense card with edit/delete actions
        │   ├── ExpenseList.jsx       # List of filtered expenses or EmptyState
        │   ├── FilterBar.jsx         # Search, month, category, date range, and sort controls
        │   ├── Header.jsx            # Brand, currency picker, CSV import/export, theme, logout
        │   ├── LoginPage.jsx         # Login/register toggle view with validation and aria attrs
        │   ├── MonthSelector.jsx     # Month dropdown filter
        │   ├── SearchBar.jsx         # Live title/note search input
        │   ├── SummaryPanel.jsx      # Live total and per-category breakdown
        │   └── Toast.jsx             # Accessible status toast notification
        ├── context/
        │   └── AuthContext.jsx       # Auth state (/api/auth/me check, login, register, logout)
        ├── data/
        │   └── expenseStorage.js     # API-backed CRUD, bulk import, and clear-all functions
        ├── hooks/
        │   ├── useExpenses.js        # Reducer hook syncing state with expenseStorage API calls
        │   └── useTheme.js           # Light/dark mode hook persisted in localStorage
        ├── tests/
        │   ├── expenseStorage.test.js # Unit tests for API-backed expenseStorage functions
        │   └── utils.test.js         # Unit tests for formatters, validation, and CSV helpers
        └── utils/
            ├── constants.js          # CATEGORIES, currency options, and sort fields
            ├── csv.js                # CSV export, download, and row parsing helpers
            ├── formatters.js         # Intl currency, date, and month formatters
            └── validation.js         # Client-side expense & date validation
```

## Architecture

```text
+-------------------+       /api/* proxy        +------------------------+       Mongoose       +-------------+
|  React + Vite UI  | ------------------------> |   Express API Server   | -------------------> |   MongoDB   |
|  (localhost:5173) |  cookies (httpOnly JWT)   |    (localhost:5000)    |   user-scoped CRUD   |  Users &    |
|  localStorage:    | <------------------------ |  Helmet, CORS, Limiter | <------------------- |  Expenses   |
|  theme, currency  |        JSON responses     |  Auth + Expense Routes |                      +-------------+
+-------------------+                           +------------------------+
```

### Request Flows

- **Login Flow**:
  1. User submits email & password in `LoginPage.jsx` -> `AuthContext.login()` calls `POST /api/auth/login` via `src/api/client.js` (`credentials: 'include'`).
  2. Vite proxies `/api/auth/login` to Express (`server/routes/auth.js`).
  3. Express checks rate limit, looks up `User` by lowercase email, compares password with `bcryptjs`, signs a 7-day JWT, and sets an `httpOnly` `token` cookie.
  4. Response returns `{ user }` (without `passwordHash`); `AuthContext` sets `user`, and `App.jsx` mounts the tracker and triggers `useExpenses` -> `GET /api/expenses`.

- **Create Expense Flow**:
  1. User submits `ExpenseForm.jsx` -> client validates with `validateExpenseInput()`.
  2. `useExpenses.addExpense()` calls `createExpense()` -> `POST /api/expenses` with `httpOnly` cookie.
  3. `requireAuth` middleware verifies JWT and sets `req.userId`.
  4. `server/routes/expenses.js` re-validates with `validateExpenseInput()`, saves `Expense` with `user: req.userId`, and returns `201 { expense }`.
  5. `useExpenses` dispatches `ADD` to update React state immediately, and `App.jsx` shows a success toast.

## API Reference

| Method | Path | Auth | Body | Success Response | Common Errors |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/health` | No | — | `200 { "status": "ok" }` | — |
| `POST` | `/api/auth/register` | No | `{ name, email, password }` | `201 { user }` + `token` cookie | `400` validation, `409` duplicate email, `429` rate limit |
| `POST` | `/api/auth/login` | No | `{ email, password }` | `200 { user }` + `token` cookie | `400` missing fields, `401` invalid credentials, `429` rate limit |
| `POST` | `/api/auth/logout` | No | — | `200 { "ok": true }` (clears cookie) | — |
| `GET` | `/api/auth/me` | Yes | — | `200 { user }` | `401` unauthenticated |
| `GET` | `/api/expenses` | Yes | — | `200 { expenses }` | `401` unauthenticated |
| `POST` | `/api/expenses` | Yes | `{ title, amount, category, date, note? }` | `201 { expense }` | `400` validation, `401` unauthenticated |
| `PUT` | `/api/expenses/:id` | Yes | `{ title?, amount?, category?, date?, note? }` | `200 { expense }` | `400` validation, `401` unauthenticated, `404` not found / other user |
| `DELETE` | `/api/expenses/:id` | Yes | — | `200 { "ok": true, id }` | `401` unauthenticated, `404` not found / other user |
| `DELETE` | `/api/expenses` | Yes | — | `200 { "ok": true, deletedCount }` | `401` unauthenticated |
| `POST` | `/api/expenses/bulk` | Yes | `{ expenses: [...] }` | `201 { importedCount, skippedCount, expenses }` | `400` bad payload, `401` unauthenticated |

## Data Models

- **User (`server/models/User.js`)**: `name` (String), `email` (String, unique, lowercase), `passwordHash` (String, stripped in `toJSON`), `createdAt` (Date).
- **Expense (`server/models/Expense.js`)**: `user` (ObjectId ref to `User`, indexed), `title` (String, max 100), `amount` (Number, min `0.01`), `category` (enum of `CATEGORIES`), `date` (`YYYY-MM-DD`), `note` (String), `createdAt` & `updatedAt` (timestamps). Compound index on `{ user: 1, date: -1 }`.

## Authentication & Security Notes

- Passwords are hashed with `bcryptjs` (cost factor `12`). `passwordHash` is never returned in API responses.
- JWTs expire in 7 days and are stored in an `httpOnly`, `sameSite: 'lax'` cookie so client-side JavaScript cannot read the token.
- `helmet()` sets standard HTTP security headers, `cors()` restricts credentialed requests to `CLIENT_ORIGIN`, and `express-rate-limit` throttles `/api/auth/login` and `/api/auth/register`.
- All expense endpoints filter by `req.userId` and return `404` if an expense ID belongs to a different user.

## Testing

```bash
npm test
```

- `src/tests/utils.test.js`: Tests currency/date formatting, validation rules, and CSV serialization/parsing.
- `src/tests/expenseStorage.test.js`: Tests the API-backed `expenseStorage` functions with mocked `fetch`.
- `server/tests/api.test.js`: Integration tests using `supertest` and `mongodb-memory-server` covering registration, sample seeding, login/logout, `/api/auth/me`, bulk CSV validation, and cross-user isolation.

## Deployment Notes

- Set `NODE_ENV=production` on the backend so auth cookies are marked `secure: true` (requires HTTPS).
- Set `CLIENT_ORIGIN` to your deployed frontend URL (e.g. `https://expenses.example.com`) and configure a reverse proxy or platform rewrite for `/api` if frontend and backend share an origin; if hosted on separate domains, configure `sameSite: 'none'` with `secure: true`.
- Use a strong random `JWT_SECRET` and a managed MongoDB Atlas URI.

## Troubleshooting

- **MongoDB connection failed**: Ensure local `mongod` is running or verify `MONGODB_URI` and IP allowlist in MongoDB Atlas.
- **CORS error in browser**: Confirm `CLIENT_ORIGIN` in `server/.env` matches the exact browser origin (e.g. `http://localhost:5173`).
- **Cookies not saved / stays logged out**: Use `http://localhost:5173` (via Vite's `/api` proxy) rather than mixing `127.0.0.1` and `localhost`, and ensure `credentials: 'include'` is used.
- **Port already in use**: Change `PORT` in `server/.env` (and update `vite.config.js` proxy target if changed) or stop the process using port `5000` / `5173`.

## Known Limitations

- Password reset / email verification flows are not implemented.
- CSV import reads the entire file in memory on the client and posts JSON rows (server JSON limit is `1mb`).
- Rate limiting uses the default in-memory store (resets on server restart; use a Redis store for multi-instance deployments).
