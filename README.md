# StrataGrid AI · Pune route comparison

[Open the map](https://strata-grid-lja5.onrender.com/#dashboard) · [Watch the two-minute demo](https://youtu.be/Ng2mgfZJ2jU) · [Read the source](https://github.com/12karthikpra-dev/Strata_Grid)

## 1. Theme and problem

**Protecting two-wheeler riders and pedestrians.** A shortcut through a busy neighbourhood can concentrate vehicles near crossings and campus entrances. Would a longer route cross fewer congested junctions? How many minutes would it add?

## 2. Solution overview

StrataGrid lets a driver compare two routes through Pune. It shows estimated time, distance and a simulated exposure score. A planner can explore rain, traffic and closures. A reviewer can repeat the comparison offline.

**Try it.** Open the journey planner, select Hinjewadi IT Park to Shivajinagar Central and calculate. Compare the paths, expand **Why this score?**, then switch between Speed and Cargo. The selected path can change while each path's ETA stays fixed. Use the navigation preview to inspect the geometry.

This is a planning prototype. It does not verify rider safety, truck restrictions, pavement strength or flood depth. Use official guidance for actual travel.

## 3. How it works

1. React and MapLibre display the Pune street map and H3 cells. The cell overlay estimates local conditions separately from route ranking.
2. Express receives the endpoints, rainfall, traffic multiplier and manual closures. The routing engine adjusts junction baselines for rain and traffic. Junctions above the default 0.75 threshold and manual closures become rectangular avoidance zones.
3. The server requests candidate paths from OpenRouteService, GraphHopper or OSRM. Without a routing provider the local engine draws schematic paths. The browser can also show a sample preview while waiting.
4. The engine intersects every line segment with each zone, counts each junction once and adds estimated signal delay. Manual closures disqualify a path. If both paths cross a closure neither is recommended.
5. The two paths use the same rule. **Exposure = round(2 × distance in km + sum of crossed junction stress scores / 10)**, capped at 100. A blocked path displays 100. Scores are points, not probabilities or measured wear. The weights are prototype assumptions.

| Preference | Chooses the lowest value among unblocked candidates |
| --- | --- |
| Comfort (default) | ETA in minutes + exposure / 5 |
| Speed | ETA in minutes |
| Eco | Distance in km, a proxy only |
| Cargo | Exposure points, without checking vehicle restrictions |

Ties retain the original path. The alternative can be identical or worse. A score change is not evidence of CO₂ savings. The routing API keeps legacy fatigue and carbon fields at zero for compatibility. The route ranking uses explicit rules, independent of the optional Gemini assistant.

## 4. Setup and run

Use Node.js 22 or 24 and npm. From a terminal run

```bash
git clone https://github.com/12karthikpra-dev/Strata_Grid.git
cd Strata_Grid
npm install
npm run dev
```

Visit http://localhost:3000 unless PORT is configured. Put optional GEMINI_API_KEY, ORS_API_KEY, GRAPHHOPPER_API_KEY or OSRM_BASE_URL in a local .env file. Keep credentials outside Git.

```bash
npm run lint
npm test
npm run benchmark
npm run build
NODE_ENV=production npm start
```

## 5. Data or components

| Input | Source and limits |
| --- | --- |
| Pune hubs, junctions, road geometry | Bundled coordinates and scenario baselines in src/data and server/routingEngine.ts. No live traffic sensor feed. |
| Weather | Open-Meteo when available, with presets and offline estimates. |
| Streets and routing | OpenFreeMap tiles and external routing services require connectivity. Provider limits apply. Local geometry can cross buildings. |
| Driver observations | Session notes include route ID, timestamp, condition, score and rain. Export JSON before leaving the panel. Notes stay local and do not change routing. Example comments are scripted. |
| AI assistant | Optional Gemini integration. AI explanations do not validate field conditions. |

No dedicated hardware is required. Provider usage may incur charges.

## 6. Results and limits

Run `npm run benchmark` for all nine combinations of rain (0, 20, 60 mm/h) and traffic (60%, 100%, 160%) between Hinjewadi IT Park and Shivajinagar Central. The benchmark forces the local engine for reproducibility. These are simulated results, not measured journey times.

| Rain | Traffic | Original min / points | Alternative min / points | Zones bypassed |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 60% | 22 / 31 | 22 / 31 | 0 |
| 20 | 100% | 40 / 39 | 43 / 36 | 1 |
| 60 | 160% | 85 / 41 | 97 / 36 | 1 |

In eight of nine runs the alternative lowered exposure but added time. One run tied. Comfort kept the original in all nine. In the middle example three fewer points offset only 0.6 minutes of the three-minute detour. Cargo prefers the lower score.

The test suite covers equal paths, a worse provider alternative, narrow closures, blocked endpoints, unrelated closures, weather sensitivity and driver priorities. The OSRM test uses a fixture. Road distance, signal delay and junction weights need field validation. The model has no trained pothole predictor, crash labels or measured pavement savings. A field trial should compare predictions with time-stamped inspections on held-out corridors.

## 7. Demo and pitch links

- [Website](https://strata-grid-lja5.onrender.com/#home)
- [YouTube walkthrough](https://youtu.be/Ng2mgfZJ2jU) · [Backup video](https://drive.google.com/file/d/1uuSIai17yP0fiLBl-CQYZZclZdDnf0X4/view)
- Pitch deck supplied separately with the submission as `StrataGrid_AI_Pitch_10Slides.pptx`.

The video shows an earlier scoring model. Use the benchmark above for current results. Website changes appear after deployment.

## 8. Team

**Team StrataOPS**

- **Karthik Prakash** — Full-stack architecture, routing middleware, 3D map and navigation.
- **Arijit Ujjwal** — Pavement fatigue modelling, stress estimation and freight routing.
- **Sumedh Kulkarni** — H3 spatial indexing, avoidance polygons and route planning.
