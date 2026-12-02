# ITRPLUS Frontend

This React application provides the ITRPLUS user interface. The primary tax calculator and filing flows communicate with the Express API in `../backend`.

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm start
```

Set `REACT_APP_API_URL` in `.env` to the backend API base URL. The default example points to `http://localhost:5000/api`.

## Available scripts

- `npm start` - start the development server
- `npm test` - run the Create React App test runner
- `npm run build` - create a production build in `build/`

See the repository [README](../README.md) for backend setup and deployment notes.
