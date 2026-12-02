# ITRPLUS Backend

A real Node.js + Express API that replaces the old "write straight to Firebase from
the browser" pattern with a proper server: JWT auth, a server-side tax computation
engine, persisted filings, PDF exports, and document uploads.

## Database: MongoDB

Data is stored in MongoDB via Mongoose. Point `MONGO_URI` at either a local
`mongod` or a free MongoDB Atlas cluster - nothing else needs to change.

## Setup

```bash
cd itrplus-backend
npm install
cp .env.example .env      # edit JWT_SECRET, and set MONGO_URI to your Mongo instance
npm start                 # or: npm run dev (with nodemon)
```

The API listens on `http://localhost:5000` by default. On startup it connects to
`MONGO_URI` and creates the `users`/`filings` collections (and their indexes)
automatically on first write - no manual migration step.

### Getting a MongoDB instance

- **Local:** install MongoDB Community Server (see mongodb.com/try/download/community)
  and run `mongod`. Default `MONGO_URI=mongodb://127.0.0.1:27017/itrplus` will work as-is.
- **Cloud (no install):** create a free cluster at mongodb.com/cloud/atlas, add a
  database user, allow your IP, then copy the connection string it gives you into
  `MONGO_URI` in `.env` (e.g. `mongodb+srv://user:pass@cluster.mongodb.net/itrplus`).

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Port the API listens on (default 5000) |
| `JWT_SECRET` | Secret used to sign auth tokens - **change this before deploying** |
| `CORS_ORIGIN` | Origin allowed to call the API (your React app's URL) |
| `MONGO_URI` | MongoDB connection string (local `mongod` or Atlas) |

## API reference

### Auth
- `POST /api/auth/register` — `{ fullName, email, password, panNumber? }` → `{ token, user }`
- `POST /api/auth/login` — `{ email, password }` → `{ token, user }`
- `GET /api/auth/me` — requires `Authorization: Bearer <token>` → `{ user }`

### Tax engine (server-side, both require auth)
- `POST /api/tax/calculate` — `{ grossSalary, otherIncome?, homeLoanInterest?, section80C?, section80D?, regime? }` → full computation breakdown
- `POST /api/tax/compare-regimes` — same body → `{ old, new, recommended }`

### Filings (all require auth)
- `GET /api/filings` — list the logged-in user's filings
- `POST /api/filings` — create a filing; computation snapshot is generated and stored server-side
- `GET /api/filings/:id` — fetch one
- `PATCH /api/filings/:id` — update fields; snapshot is recomputed automatically
- `DELETE /api/filings/:id`
- `POST /api/filings/:id/documents` — multipart upload (`file` field) for PAN/Aadhaar/salary slip, max 5MB, PDF/JPG/PNG only
- `GET /api/filings/:id/pdf` — streams a generated PDF computation summary

## Security notes for production

- Rotate `JWT_SECRET` and never commit `.env`.
- Add HTTPS termination (e.g. behind Nginx or a platform like Render/Railway) - this
  server itself speaks plain HTTP.
- The rate limiter in `server.js` is intentionally generous (300 req/15 min) for
  development; tighten per-route limits (especially `/api/auth/login`) before
  going live to slow down credential-stuffing attempts.
- File uploads are stored on local disk under `uploads/` - for real deployment,
  swap `middleware/upload.js` to stream to S3/Cloud Storage instead so it survives
  redeploys and scales past a single instance.

## Tax rules implemented

FY 2024-25 (AY 2025-26) individual slabs, both regimes, standard deduction,
Section 24(b) home loan interest, Section 80C, Section 80D, Section 87A rebate,
and 4% health & education cess. See `utils/taxEngine.js` — it's a pure function,
so you can unit test it directly without spinning up the server:

```js
const { computeTax } = require("./utils/taxEngine");
computeTax({ grossSalary: 1200000, otherIncome: 0, regime: "new" });
```
