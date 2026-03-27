# Frontend (FE) - ShopHub

This is the React + TypeScript + Vite frontend for the e-commerce task project.

## Prerequisites

- Node.js 18+ (recommended)
- npm 9+
- Backend API running (from `../BE`)

## Install Dependencies

From project root:

- `npm install`

Or only for FE:

- `npm install -w FE`

## Run Frontend

From project root:

- `npm run dev -w FE`

The frontend runs on Vite (usually `http://localhost:5173`).

## API Configuration

Frontend uses:

- `VITE_API_BASE_URL` (optional)

If `VITE_API_BASE_URL` is not set, requests use relative `/api` and Vite proxy forwards to backend at `http://localhost:5000`.

## Build and Checks

- Lint: `npm run lint -w FE`
- Typecheck: `npm run typecheck -w FE`
- Build: `npm run build -w FE`

## Seed Note

Seed data is handled by backend, not frontend.

Before reviewing FE flows, run backend seed once:

- `npm run seed -w BE`

