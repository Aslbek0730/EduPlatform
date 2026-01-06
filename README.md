# EduPlatform

Education Center Monitoring Platform (React + Node.js + MongoDB).

## Structure

- `backend`: Express + MongoDB API
- `frontend`: React SPA (Vite)

## Quick start

Backend:

```bash
cd backend
cp .env.example .env
node src/server.js
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Seed data:

```bash
cd backend
npm run seed
```

## Notes

- Auth is JWT-based.
- Role-based routes are enforced in the API.
- Parent mobile APK will integrate later via the API.
- API contract: `backend/API.md`
- Frontend API base URL: `frontend/.env.example`

## Tests

```bash
cd backend
npm install
npm test
```
