live demo link [https://github.com/Avinash-Angadi/Ai-food-demand-prediction.git](https://agent-6b1071a6689c9bf73f20da--itrplus-income-tax.netlify.app/)

# ITRPLUS - Income Tax Planning and Filing

ITRPLUS is a React frontend with a Node.js/Express API and MongoDB persistence. It includes tax calculation and regime comparison tools, account registration and login, saved filing records, PDF summaries, and document uploads.

## Project structure

- `frontend/` - React application (Create React App)
- `backend/` - Express API, JWT authentication, MongoDB models, tax engine, and PDF generation
- `SETUP.md` - Additional end-to-end setup and usage notes

## Requirements

- Node.js and npm
- MongoDB locally or a MongoDB Atlas connection

## Run locally

### Backend

In PowerShell:

```powershell
Set-Location backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and set a unique, long `JWT_SECRET`. Set `MONGO_URI` to your local MongoDB instance or Atlas connection string. Do not commit `.env`.

Then start the API:

```powershell
npm start
```

The API listens on `http://localhost:5000` by default. Check `http://localhost:5000/api/health` for its health status.

### Frontend

In a second PowerShell terminal:

```powershell
Set-Location frontend
npm install
Copy-Item .env.example .env
npm start
```

The React app runs at `http://localhost:3000`. Set `REACT_APP_API_URL` in `frontend/.env` if the backend is hosted at a different URL.

## Important notes

- The backend tax engine documents its implemented rules as FY 2024-25 (AY 2025-26). Confirm the applicable tax year and current rules before relying on calculations; this project is not tax or legal advice.
- Uploaded files are stored locally under `backend/uploads/`. Use managed private storage for a production deployment.
- Configure production `JWT_SECRET`, `CORS_ORIGIN`, MongoDB access, HTTPS, and rate limits before deploying.
- Some frontend components still contain legacy Firebase integrations. Firebase client configuration is not a server-side secret, but restrict its API key and configure Firebase security rules appropriately.

## API documentation

See [backend/README.md](backend/README.md) for API routes, environment variables, and tax-engine details.
