# Library Management System (React + Node.js + MongoDB + JWT)

Full-stack recreation of the Library Management System using **React (Vite + React Router)** for the frontend, **Node.js (Express)** for the REST API, **MongoDB** for persistence, and **JWT (`httpOnly` cookie + Bearer fallback)** for role-based authentication.

## Features

- **Role-Based Authentication (JWT):** Separate flows for **User**, **Staff**, and **Admin** with `bcryptjs` password hashing (plus optional fallback support for legacy plaintext `lmsdb` accounts via `ALLOW_LEGACY_PLAINTEXT_PASSWORDS=true`).
- **Admin Portal:** Create additional admin accounts (authorized admins only), add staff, delete staff, and search/view all staff.
- **Staff Portal:** Add books, delete books, update book copies, search/view all books, rent books to registered users (14-day due date, atomic copy decrement), process book returns, and approve/reject rental extension requests (+7 days).
- **User Portal:** Register/login, search/browse available books, track active and returned rentals, and request 7-day return extensions.

## Architecture

```text
library-management-system/
├── backend/
│   ├── api/index.js               # Vercel serverless entry point
│   ├── vercel.json                # Vercel backend rewrite config
│   └── src/
│       ├── app.js                 # Express app (CORS, cookies, JSON, routes, error middleware)
│       ├── server.js              # Local HTTP server entry point
│       ├── config/                # Env loader & serverless-safe MongoDB client cache
│       ├── constants/             # Roles, collection names, rental durations
│       ├── middleware/            # JWT auth, role authorization, input validation, error handler
│       ├── repositories/          # MongoDB data access layer
│       ├── services/              # Business rules & transactions/compensations
│       ├── controllers/           # HTTP request/response handlers
│       ├── routes/                # Express route modules mounted at /api
│       └── utils/                 # ApiError, asyncHandler, JWT, password, date helpers
└── frontend/
    ├── netlify.toml               # Netlify build & SPA redirect rules
    ├── vercel.json                # Vercel SPA rewrite rules
    ├── public/_redirects          # Netlify SPA fallback
    └── src/
        ├── api/                   # Centralized fetch client + domain API modules
        ├── context/               # AuthContext for session state & login/logout
        ├── components/            # Shared UI components (PageCard, DataTable, SearchBar, etc.)
        ├── pages/                 # Auth, Admin, Staff, and User pages
        └── routes/                # Role-protected React Router routes
```

## Database Collections (`lmsdb`)

| Collection | Fields |
|-----------|--------|
| `Admin` | `User_ID` (unique), `Name`, `Password`, `Contact` |
| `Staff` | `Staff_ID` (unique), `Name`, `Password`, `Contact` |
| `Users` | `User_ID` (unique), `Name`, `Password`, `Contact` |
| `Books` | `Book_ID` (unique), `Category`, `Name`, `Author`, `Copies` |
| `Rent` | `_id`, `Book_ID`, `Borrower_Name`, `Borrower_Contact`, `User_ID`, `Rent_Date`, `Due_Date`, `Returned`, `Return_Date`, `Extension_Requested`, `Extension_Status`, `Extension_Request_Date` |

## Local Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Configure `backend/.env` (created from `backend/.env.example`):
   - Set `MONGODB_URI` to your local MongoDB or MongoDB Atlas connection string.
   - Set `JWT_SECRET` to a strong random string (`openssl rand -base64 32`).
3. Seed sample dummy data (idempotent — safe to re-run):
   ```bash
   npm run seed
   ```
   Sample accounts created:
   - **Admin:** `admin01` / `Admin@123` (or `admin02` / `Admin@123`)
   - **Staff:** `staff01` / `Staff@123` (or `staff02`, `staff03`)
   - **User:** `user01` / `User@123` (or `user02`, `user03`, `user04`)
4. Start both backend and frontend together:
   ```bash
   npm run dev
   ```
   Or run them in separate terminals (`npm run dev:backend` on `http://localhost:5000` and `npm run dev:frontend` on `http://localhost:5173`, which proxies `/api` to the backend).

## Tests & Build

```bash
npm run test:backend
npm run build:frontend
```

## Deploying to Vercel or Netlify

### Option A: Backend on Vercel + Frontend on Vercel or Netlify
1. **Deploy `backend/` to Vercel:**
   - Set **Root Directory** to `backend`.
   - Add environment variables: `NODE_ENV=production`, `MONGODB_URI`, `MONGODB_DB=lmsdb`, `JWT_SECRET`, and `CLIENT_URL=https://your-frontend-domain.vercel.app` (or `.netlify.app`, comma-separated for multiple).
2. **Deploy `frontend/` to Netlify or Vercel:**
   - Set **Root Directory** to `frontend`, build command `npm run build`, output directory `dist`.
   - Set environment variable `VITE_API_BASE_URL=https://your-backend-domain.vercel.app/api`.
   - SPA routing is pre-configured via `frontend/vercel.json`, `frontend/netlify.toml`, and `frontend/public/_redirects`.
