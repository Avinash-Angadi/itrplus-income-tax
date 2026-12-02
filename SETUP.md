# ITRPLUS — full-stack setup

This is now a real two-tier app: a React frontend and a Node.js/Express + MongoDB
backend. Firebase Realtime Database writes have been replaced with calls to the
backend API; Firebase is no longer required for auth or data storage.

```
itrplus-fullstack/
├── backend/     Node.js + Express API (JWT auth, tax engine, filings, PDF export)
└── frontend/    React app (unchanged UI, rewired to call the backend)
```

## 1. Run the backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set:
- `JWT_SECRET` to a long random string (this signs login tokens — don't ship the placeholder value)
- `MONGO_URI` to your MongoDB connection string — either a local `mongod`
  (`mongodb://127.0.0.1:27017/itrplus`, the default) or a free MongoDB Atlas
  cluster (`mongodb+srv://user:pass@cluster.mongodb.net/itrplus`)

Then, with MongoDB running/reachable:

```bash
npm start
```

You should see:
```
MongoDB connected -> 127.0.0.1/itrplus
ITRPLUS backend running on http://localhost:5000
```

The `users` and `filings` collections are created automatically on first write —
no separate migration step.

Verify it's alive:
```bash
curl http://localhost:5000/api/health
# {"status":"ok","timestamp":"..."}
```

Full API details are in `backend/README.md`.

## 2. Run the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

This opens `http://localhost:3000`. `.env`'s `REACT_APP_API_URL` points it at the
backend from step 1 — change it if you deploy the backend somewhere else.

## 3. Try the real flow

1. Go to `/login`, switch to "Sign Up", create an account (password ≥ 8 characters).
   This calls `POST /api/auth/register` and stores you in the MongoDB `users`
   collection with a bcrypt-hashed password, then returns a JWT stored in `localStorage`.
2. Go to `/tax-calculator` (a protected route) and enter income details. This calls
   the real backend tax engine (`POST /api/tax/calculate` and `/compare-regimes`) —
   the calculation happens on the server, not in your browser's JS.
3. Click "Save Filing to my Account" — this calls `POST /api/filings`, which
   recomputes and stores a snapshot tied to your user ID.
4. Go to `/my-filings` — lists everything you've saved, with a working
   "Download PDF" button that streams a real generated PDF from the server.

## What actually changed vs. the original project

| Before | Now |
|---|---|
| Firebase Auth (client-side only) | Express + JWT + bcrypt, tokens verified server-side on every protected route |
| Tax math computed in the browser, editable via devtools | Tax math computed in `backend/utils/taxEngine.js`, runs only on the server |
| Raw `push()` of arbitrary form shape into Firebase Realtime DB | Structured `Filing` model (Mongoose/MongoDB) with validation, per-user scoping, and a persisted computation snapshot |
| File uploads stored filename-only, no actual file saved | Real multipart upload via multer, saved to disk, served back via `/uploads` |
| No PDF/export capability | `GET /api/filings/:id/pdf` streams a generated computation summary PDF |
| No regime comparison | `POST /api/tax/compare-regimes` returns old vs. new regime side by side with a recommendation |

## What I'd still add before calling this production-ready

- Move file storage from local disk to S3/Cloud Storage (disk doesn't survive
  redeploys on most hosts and doesn't scale past one instance).
- Move from a single MongoDB instance to a replica set (Atlas gives you this by
  default) once you have real concurrent users, for durability and failover.
- Add refresh tokens / shorter-lived access tokens instead of a single 7-day JWT.
- Add server-side PAN/Aadhaar format checks on the `Filing` model, not just on
  the `User.panNumber` field.
- Add automated tests for `taxEngine.js` — it's a pure function, so this is cheap
  and high-value (it's the part most likely to need updates every budget cycle).
