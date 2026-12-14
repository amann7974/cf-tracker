# CF Radar — Codeforces DSA Clarity & Rating Tracker

Full-stack MERN (**MongoDB + Express/Node.js + React**) application for tracking Codeforces solved problems, DSA topic clarity (`Strong` / `Medium` / `Weak` / `To Learn`), rating ceilings per topic, contest upsolving, and blind practice drills.

https://cf-tracker-zeta.vercel.app/

## Architecture

- **`server/` (Node.js + Express + Mongoose)**
  - `src/models/`: `UserProfile`, `SolvedProblem`, `ProblemCatalog`
  - `src/services/codeforcesApi.js`: Syncs `user.info`, `user.rating`, `user.status`, and `problemset.problems` from the official Codeforces API while preserving your personal notes, clarity scores, and solve modes.
  - `src/services/analyticsService.js`: Computes the **Topic × Rating Mastery Matrix**, strength tiers, highest overall vs. highest solo rating per topic, **What to Learn Next** roadmap priorities, **Contest Upsolve Queue (N+1 / N+2)**, and **Blind Practice Recommendations**.
- **`client/` (React + Vite + Tailwind CSS)**
  - **Overview & Matrix**: KPI strip, clickable Topic × Rating Heatmap Matrix, prioritized learning gaps, and mistake breakdown.
  - **Topics & Roadmap**: Filterable Strong / Medium / Weak / To Learn topic explorer with prerequisites and per-topic problem drill-down.
  - **Problem Notebook**: Searchable/filterable log with a slide-over inspector to rate clarity (`1–5`), tag `Solo AC` / `Used Hint` / `Read Editorial`, tag bottlenecks, and write "Aha!" notes.
  - **Practice Coach**: Contest upsolve queue, spaced-repetition re-solve queue, and tag-hidden Blind Practice Drills.

## Setup & Running Locally

1. **Ensure MongoDB is running** locally on `mongodb://127.0.0.1:27017/cf-tracker`, or update `MONGODB_URI` in `server/.env` (e.g., with a MongoDB Atlas URI).
2. **Start the backend API** (port `5000`):
   ```bash
   npm run dev:server
   ```
3. **Start the React frontend** (port `5173`):
   ```bash
   npm run dev:client
   ```
4. Open `http://localhost:5173`, enter your Codeforces handle and click **Sync Codeforces** (or click **Load Sample Profile** to explore immediately).

## Scripts

- `npm test` — Run backend unit tests (`node --test`)
- `npm run build` — Build the React client for production

## Deploying (Option B: Render Backend + Vercel Frontend + MongoDB Atlas)

1. **MongoDB Atlas Network Access**:
   - In Atlas → **Network Access**, allow `0.0.0.0/0` so Render's dynamic IPs can connect.
2. **Push to GitHub**:
   - `.gitignore` is configured to exclude `server/.env`, `node_modules/`, and `client/dist/`.
3. **Deploy Backend on Render** (using `render.yaml` or manual Web Service):
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**:
     - `MONGODB_URI` = your Atlas connection string
     - `CLIENT_ORIGIN` = your Vercel URL (e.g., `https://cf-radar.vercel.app`)
4. **Deploy Frontend on Vercel**:
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Environment Variable**:
     - `VITE_API_URL` = your Render backend URL (e.g., `https://cf-radar-api.onrender.com`)
5. **Update `CLIENT_ORIGIN` on Render** with your final Vercel URL (comma-separated if you want both `http://localhost:5173` and your Vercel URL).
