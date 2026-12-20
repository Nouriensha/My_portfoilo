# Portfolio Backend (Express + MongoDB + GridFS)

Stores portfolio content (`profile`, `skills`, `projects`, `certificates`) in MongoDB and streams uploaded **certificate images**, **project images**, **avatar photos**, and **resume PDFs** from **MongoDB GridFS**.

## Setup
1. Copy `.env.example` to `.env` and fill in your `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`:
   ```powershell
   cd backend
   copy .env.example .env
   npm install
   ```
2. Start the API server:
   ```powershell
   npm run dev
   ```
   The API runs on `http://localhost:5000` (and Vite proxies `/api` to it automatically).

## Endpoints
- `GET /api/health` — Health check
- `POST /api/auth/login` — Admin login (returns JWT)
- `PUT /api/auth/password` — Change admin password (auth required)
- `GET /api/portfolio` — Fetch stored portfolio content
- `PUT /api/portfolio` — Save updated portfolio content (auth required)
- `POST /api/media/upload` — Upload image/PDF into MongoDB GridFS (auth required)
- `GET /api/media/:id` — Stream image/PDF from MongoDB GridFS
- `DELETE /api/media/:id` — Delete file from MongoDB GridFS (auth required)
