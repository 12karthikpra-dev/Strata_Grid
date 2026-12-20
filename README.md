# StrataGrid AI

### Predicting Road Stress. Protecting Cities. Powering Smarter Traffic.

**Live Deployed Web App:** https://strata-grid-lja5.onrender.com/  
**GitHub Repository:** https://github.com/12karthikpra-dev/Strata_Grid

---

## 1. Theme and Problem

**Challenge Theme:** `Protecting Two-Wheeler Riders and Pedestrians`

Modern navigation apps optimize purely for individual travel time, funneling thousands of vehicles and heavy freight trucks onto the same narrow shortcut roads simultaneously. Under the AASHTO 4th-Power Law, heavy axle loads inflict exponentially greater pavement fatigue than passenger cars, while monsoon rainfall saturates road subgrades and reduces load-bearing capacity by up to 60%. This creates sudden potholes, waterlogged traps, and heavy-truck cut-throughs on residential and campus streets—putting two-wheeler riders and pedestrians at severe crash risk.

---

## 2. Solution Overview

**StrataGrid AI** is an infrastructure-aware traffic orchestration and digital twin platform that balances **travel time** against **predicted road health**:

* **What it does:** Maps urban corridors onto a route-exact **Uber H3 Resolution-8** hexagonal grid, calculates a dynamic **0–100 Road Stress Score** (traffic load, axle weight, and live weather), converts overloaded junctions (`congestionScore > 0.75`) into GeoJSON `avoid_polygons`, and computes road-snapped detours via **OSRM / OpenRouteService / GraphHopper** with a Google-Maps-style turn-by-turn **Start Navigation** HUD.
* **Who uses it:**
  * **Drivers & Two-Wheeler Riders:** Compare **Original (GPS)** vs. **Suggested (AI)** routes, avoid pothole/waterlogging hotspots, and follow turn-by-turn directions.
  * **Freight & Fleet Operators:** Route Class 7–8 heavy trucks away from fragile residential/campus roads (e.g., PCCOE/Akurdi) onto reinforced ring highways.
  * **Municipal & City Traffic Authorities:** Inspect live junction signal states, H3 stress heatmaps, and Gemini 3.7 Flash geotechnical assessments for preventive maintenance.

---

## 3. How It Works

### System Architecture & 8-Stage Pipeline

```text
Telemetry & Open-Meteo Weather
        ↓
Route-Exact Uber H3 Discretization (Res-8)
        ↓
Stress Tensor & Hydrology Engine (AASHTO ESAL + Darcy Moisture)
        ↓
Junction Congestion Prediction & GeoJSON avoid_polygons Builder
        ↓
AI Fatigue Forecasting & Gemini 3.7 Flash Multimodal Forensics
        ↓
Multi-Engine Detour Routing (OSRM / OpenRouteService / GraphHopper)
        ↓
Live Junction Signal Gating (GREEN / AMBER / RED_CONGESTED / DIVERTED)
        ↓
3D MapLibre Light-Mode Digital Twin & Turn-by-Turn Navigation HUD
```

### Core Modules
* **Backend Routing Engine (`server/routingEngine.ts` & `server/apiApp.ts`):** Express API exposing `/api/traffic/junctions`, `/api/routing/avoid-polygons`, `/api/routing/route`, `/api/hex-stress`, `/api/verify-case-study`, `/api/weather`, and `/api/chat/stream`.
* **Spatial & Stress Math (`src/data/puneHexGrid.ts`, `src/utils/stressCalculator.ts`):** `generateRouteH3Cells` generates H3 cells strictly along active routes and computes stress, moisture saturation, shear strain ($\mu\varepsilon$), and Pavement Condition Index (PCI).
* **Frontend 3D Map & Navigation (`src/components/MapDashboard.tsx`, `src/components/panels/NavigationHud.tsx`):** Always-on light mode (`OpenFreeMap Liberty`), side-by-side **Original vs. Suggested** comparison, live traffic particles, and 3D chase-camera turn-by-turn navigation.

---

## 4. Setup and Run

### Prerequisites
* **Node.js** `20+` and **npm**

### Local Development
```bash
# 1. Clone the repository
git clone https://github.com/12karthikpra-dev/Strata_Grid.git
cd Strata_Grid

# 2. Install dependencies
npm install

# 3. Configure environment variables (optional — works out of the box with free defaults)
cp .env.example .env
# Optional keys in .env:
#   PORT=3005
#   GEMINI_API_KEY=...        (falls back to built-in geotechnical engine if omitted)
#   ORS_API_KEY=...           (free OpenRouteService key for avoid_polygons)
#   GRAPHHOPPER_API_KEY=...   (free GraphHopper key for custom_model)
#   OSRM_BASE_URL=https://router.project-osrm.org

# 4. Run full-stack dev server (Express API + Vite HMR)
npm run dev
```
Open **http://localhost:3005** (or `http://localhost:3000` if `PORT` is not set).

### Production Build & Type Check
```bash
npm run lint    # TypeScript check (tsc --noEmit)
npm run build   # Builds Vite client (dist/) + Express server (dist/server.cjs)
npm run start   # Runs production server
```

---

## 5. Data or Components

### Datasets & Live Feeds (Software-Only Level 1 — \$0 Hardware Cost)
| Component / Data Source | Purpose | Cost |
| --- | --- | --- |
| **Pune Corridor & Hub Dataset** (`src/data/puneHubs.ts`, `puneHexGrid.ts`, `puneRoutes.ts`) | 15 Pune Metro hubs, 14 monitored junctions, and corridor anchors | Free (Included) |
| **Open-Meteo API** (`src/services/liveWeatherService.ts`) | Live temperature, humidity, wind, and precipitation (mm/h) for Pune | Free (No key) |
| **OpenFreeMap Vector Tiles** (`tiles.openfreemap.org`) | Light-mode street cartography (`liberty` / `positron`) | Free (No key) |
| **OSRM / OpenRouteService / GraphHopper** (`server/routingEngine.ts`) | Road-snapped detour routing (`avoid_polygons` / `custom_model`) | Free tier / Demo |
| **Google Gemini 3.7 Flash** (`server/apiApp.ts`) | AI copilot & multimodal road distress verification (with offline fallback) | Free tier / Optional |
| **Cloud Hosting** (`render.yaml`, `vercel.json`) | Node Web Service on Render / Serverless API on Vercel | \$0–\$25/month |

---

## 6. Results

### Test Conditions & Observed Numbers
* **Build & Type Verification:** `npm run lint` (`tsc --noEmit`) and `npm run build` pass with exit code `0`.
* **Pune Corridor Test (`Hinjewadi IT Park ↔ Shivajinagar Central`, `20 mm/h` rain, OSRM engine):**
  * **Original (GPS):** `14.2 km`, `18 min`, `78%` Road Stress (crosses congested `Pune University Circle`).
  * **Suggested (AI Detour):** `19.8 km`, `22 min`, `30%` Road Stress (**`-62%` pavement wear**, `-4.0 kg CO₂`, avoids `Pune University Circle`).
* **Freight Corridor (`PCCOE Akurdi ↔ Hadapsar`):** Redirects heavy multi-axle freight onto the Spine Road & Ring Highway bypass, reducing residential corridor wear by **78%**.
* **Pilot Simulation Targets:** `42%` asphalt fatigue reduction, `84%` pothole incursion drop, `3.8×` lifespan extension, `440%` maintenance ROI.

### Known Limitations (Where It Fails)
* **Public OSRM Demo Rate Limits & Static Weights:** Without an `ORS_API_KEY` or `GRAPHHOPPER_API_KEY`, the public OSRM demo server uses static OSM edge speeds and may rate-limit under heavy concurrent load (automatically falling back to the local detour kernel).
* **Simulated Junction Telemetry:** Level 1 PoC uses modeled Pune junction baselines + live Open-Meteo weather rather than live municipal WIM/CCTV hardware feeds.
* **Render Free-Tier Cold Starts:** On Render's free tier, the service sleeps after ~15 minutes of inactivity (~30–50s wake-up delay).

---

## 7. Demo and Pitch Links

* **Live Deployed Application:** https://strata-grid-lja5.onrender.com/
* **GitHub Repository:** https://github.com/12karthikpra-dev/Strata_Grid
* **Pitch Deck:** `StrataGrid_AI_Pitch_10Slides.pptx` (included in submission)
* **Idea Submission:** `StrataGrid_AI_Idea_Submission.pptx` (included in submission)

---

## 8. Team

**Team StrataOPS**

* **Karthik Prakash** — *Lead Architect & Systems Engineer* (Full-stack architecture, OSRM/ORS/GraphHopper routing middleware, MapLibre 3D & Navigation HUD)
* **Arijit Ujjwal** — *Road Wear AI & Smart Routing Lead* (AASHTO 4th-power fatigue modeling, ML stress prediction, heavy-freight bypass logic)
* **Sumedh Kulkarni** — *Geospatial Systems & Traffic Routing Lead* (Route-exact Uber H3 spatial discretization, congestion avoid-polygon generation, cooperative routing)

---

© 2026 StrataGrid AI — Team StrataOPS
