export type RoutingEngineProvider = 'auto' | 'ors' | 'osrm' | 'graphhopper' | 'local';

export type SignalState = 'GREEN' | 'AMBER' | 'RED_CONGESTED' | 'DIVERTED';

export interface TrafficJunction {
  id: string;
  name: string;
  district: string;
  lon: number;
  lat: number;
  baseCongestion: number; // 0.0 - 1.0
  congestionScore: number; // 0.0 - 1.0
  waitTimeSec: number;
  stressScore: number; // 0 - 100
  signalState: SignalState;
  corridor: string;
  roadType: 'arterial' | 'highway' | 'bridge' | 'urban_corridor' | 'freight_spur';
  avoided?: boolean;
}

export interface GeoJsonMultiPolygon {
  type: 'MultiPolygon';
  coordinates: number[][][][];
}

export interface GraphHopperCustomModel {
  priority: Array<{ if: string; multiply_by: string }>;
  speed: Array<{ if: string; multiply_by: string }>;
  areas: {
    type: 'FeatureCollection';
    features: Array<{
      type: 'Feature';
      id: string;
      geometry: {
        type: 'Polygon';
        coordinates: number[][][];
      };
      properties: Record<string, unknown>;
    }>;
  };
}

export interface NavigationStep {
  id: string;
  instruction: string;
  roadName: string;
  maneuverType: string;
  modifier?: string;
  distanceMeters: number;
  durationSec: number;
  location: [number, number];
}

export interface RoutedGeoOption {
  id: string;
  name: string;
  type: 'selfish' | 'cooperative';
  corridor: string;
  color: string;
  durationMin: number;
  distanceKm: number;
  avgStress: number;
  structuralImpact: string;
  isRecommended: boolean;
  tag: string;
  pathCoords: [number, number][];
  traversedH3: string[];
  blocked: boolean;
  zoneCount: number;
  // Legacy API fields. No field measurements are available.
  fatigueSavedPct: number;
  co2SavedKg: number;
  description: string;
  engineUsed?: string;
  avoidedJunctions?: string[];
  steps?: NavigationStep[];
}

export interface RoutingRequestParams {
  start: [number, number]; // [lon, lat]
  end: [number, number]; // [lon, lat]
  originName?: string;
  destName?: string;
  corridor?: string;
  rainfallMm?: number;
  trafficMultiplier?: number;
  congestionThreshold?: number;
  avoidDeltaDeg?: number;
  engine?: RoutingEngineProvider;
  closedPoints?: Array<{ lon: number; lat: number; name?: string }>;
  orsApiKey?: string;
  graphhopperApiKey?: string;
  osrmBaseUrl?: string;
}

export interface RoutingEngineResult {
  routes: RoutedGeoOption[];
  geojson: GeoJSON.FeatureCollection;
  avoidPolygons: GeoJsonMultiPolygon | null;
  customModel: GraphHopperCustomModel | null;
  junctions: TrafficJunction[];
  avoidedJunctions: TrafficJunction[];
  engineUsed: string;
  attemptedEngines: string[];
  thresholdUsed: number;
  timestamp: string;
}

interface AvoidBox {
  junction: TrafficJunction;
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
  ring: number[][];
}

const BASE_PUNE_JUNCTIONS: Array<
  Omit<TrafficJunction, 'congestionScore' | 'waitTimeSec' | 'stressScore' | 'signalState'>
> = [
  {
    id: 'jct-wakad-bridge',
    name: 'Wakad Bridge Junction',
    district: 'Wakad / Hinjewadi Link',
    lon: 73.7663,
    lat: 18.5987,
    baseCongestion: 0.84,
    corridor: 'hinjewadi_shivajinagar',
    roadType: 'bridge',
  },
  {
    id: 'jct-jagtap-dairy',
    name: 'Jagtap Dairy Chowk',
    district: 'Pimple Saudagar',
    lon: 73.784,
    lat: 18.592,
    baseCongestion: 0.72,
    corridor: 'hinjewadi_shivajinagar',
    roadType: 'arterial',
  },
  {
    id: 'jct-parihar-aundh',
    name: 'Parihar Chowk',
    district: 'Aundh',
    lon: 73.801,
    lat: 18.575,
    baseCongestion: 0.69,
    corridor: 'hinjewadi_shivajinagar',
    roadType: 'urban_corridor',
  },
  {
    id: 'jct-university-circle',
    name: 'Pune University Circle',
    district: 'Ganeshkhind / Shivajinagar',
    lon: 73.824,
    lat: 18.544,
    baseCongestion: 0.86,
    corridor: 'hinjewadi_shivajinagar',
    roadType: 'arterial',
  },
  {
    id: 'jct-chinchwad-station',
    name: 'Chinchwad Station Crossing',
    district: 'Chinchwad',
    lon: 73.774,
    lat: 18.641,
    baseCongestion: 0.77,
    corridor: 'pcmc_freight',
    roadType: 'freight_spur',
  },
  {
    id: 'jct-pimpri-separator',
    name: 'Pimpri Grade Separator',
    district: 'Pimpri MIDC',
    lon: 73.807,
    lat: 18.625,
    baseCongestion: 0.81,
    corridor: 'pcmc_freight',
    roadType: 'bridge',
  },
  {
    id: 'jct-dapodi-bridge',
    name: 'Dapodi River Bridge',
    district: 'Dapodi',
    lon: 73.828,
    lat: 18.583,
    baseCongestion: 0.78,
    corridor: 'pcmc_freight',
    roadType: 'bridge',
  },
  {
    id: 'jct-swargate-jedhe',
    name: 'Swargate Jedhe Chowk',
    district: 'Swargate',
    lon: 73.858,
    lat: 18.5018,
    baseCongestion: 0.83,
    corridor: 'pcmc_freight',
    roadType: 'urban_corridor',
  },
  {
    id: 'jct-chandani-chowk',
    name: 'Chandani Chowk Interchange',
    district: 'Kothrud / Bavdhan',
    lon: 73.781,
    lat: 18.5078,
    baseCongestion: 0.66,
    corridor: 'kothrud_vimannagar',
    roadType: 'highway',
  },
  {
    id: 'jct-yerawada-bridge',
    name: 'Yerawada Bund Garden Bridge',
    district: 'Yerawada',
    lon: 73.882,
    lat: 18.552,
    baseCongestion: 0.74,
    corridor: 'kothrud_vimannagar',
    roadType: 'bridge',
  },
  {
    id: 'jct-sinhagad-ambil',
    name: 'Sinhagad Rd / Ambil Odha',
    district: 'Parvati Basin',
    lon: 73.8415,
    lat: 18.4922,
    baseCongestion: 0.76,
    corridor: 'katraj_shivajinagar',
    roadType: 'urban_corridor',
  },
  {
    id: 'jct-pashan-bypass',
    name: 'Pashan-Sus Highway Link',
    district: 'Pashan',
    lon: 73.782,
    lat: 18.542,
    baseCongestion: 0.31,
    corridor: 'hinjewadi_shivajinagar',
    roadType: 'highway',
  },
  {
    id: 'jct-spine-moshi',
    name: 'Spine Road Moshi Corridor',
    district: 'PCMC North',
    lon: 73.824,
    lat: 18.669,
    baseCongestion: 0.28,
    corridor: 'pcmc_freight',
    roadType: 'highway',
  },
  {
    id: 'jct-kharadi-bypass',
    name: 'Mundhwa-Kharadi Bypass',
    district: 'Kharadi',
    lon: 73.951,
    lat: 18.544,
    baseCongestion: 0.36,
    corridor: 'baner_kharadi',
    roadType: 'highway',
  },
];

/**
 * Stage 1: Predict live congestion scores, signal wait times, and road stress per junction.
 */
export function predictJunctionCongestion(params?: {
  rainfallMm?: number;
  trafficMultiplier?: number;
  threshold?: number;
  closedPoints?: Array<{ lon: number; lat: number; name?: string }>;
}): TrafficJunction[] {
  const rainfallMm = Math.max(0, Math.min(150, params?.rainfallMm ?? 20));
  const trafficMultiplier = Math.max(40, Math.min(200, params?.trafficMultiplier ?? 100));
  const threshold = params?.threshold ?? 0.75;

  const rainFactor = 1 + (rainfallMm / 100) * 0.28;
  const trafficFactor = trafficMultiplier / 100;

  const junctions: TrafficJunction[] = BASE_PUNE_JUNCTIONS.map((j) => {
    const rawScore = j.baseCongestion * (0.65 + trafficFactor * 0.35) * rainFactor;
    const congestionScore = Number(Math.min(0.99, Math.max(0.12, rawScore)).toFixed(2));
    const stressScore = Math.min(100, Math.max(15, Math.round(congestionScore * 96 + (rainfallMm > 45 ? 6 : 0))));
    const waitTimeSec = Math.round(18 + Math.pow(congestionScore, 2.2) * 195);

    let signalState: SignalState = 'GREEN';
    if (congestionScore > threshold) {
      signalState = 'RED_CONGESTED';
    } else if (congestionScore >= 0.55) {
      signalState = 'AMBER';
    }

    return {
      ...j,
      congestionScore,
      waitTimeSec,
      stressScore,
      signalState,
    };
  });

  if (params?.closedPoints && params.closedPoints.length > 0) {
    params.closedPoints.forEach((pt, idx) => {
      if (Number.isFinite(pt.lon) && Number.isFinite(pt.lat)) {
        junctions.push({
          id: `jct-closed-${idx + 1}`,
          name: pt.name || `Manual Closure Sector #${idx + 1}`,
          district: 'Active Closure',
          lon: pt.lon,
          lat: pt.lat,
          baseCongestion: 1,
          congestionScore: 0.99,
          waitTimeSec: 300,
          stressScore: 100,
          signalState: 'RED_CONGESTED',
          corridor: 'manual_override',
          roadType: 'urban_corridor',
        });
      }
    });
  }

  return junctions;
}

/**
 * Stage 2: Convert congested junctions into GeoJSON MultiPolygon avoid zones + GraphHopper custom_model.
 */
export function buildCongestionAvoidPolygons(
  junctions: TrafficJunction[],
  options?: { threshold?: number; delta?: number }
): {
  avoidPolygons: GeoJsonMultiPolygon | null;
  avoidBoxes: AvoidBox[];
  avoidedJunctions: TrafficJunction[];
  customModel: GraphHopperCustomModel | null;
} {
  const threshold = options?.threshold ?? 0.75;
  const delta = options?.delta ?? 0.0012;

  const congested = junctions.filter((j) => j.corridor === 'manual_override' || j.congestionScore > threshold);
  if (congested.length === 0) {
    return {
      avoidPolygons: null,
      avoidBoxes: [],
      avoidedJunctions: [],
      customModel: null,
    };
  }

  const avoidBoxes: AvoidBox[] = congested.map((j) => {
    const minLon = Number((j.lon - delta).toFixed(6));
    const maxLon = Number((j.lon + delta).toFixed(6));
    const minLat = Number((j.lat - delta).toFixed(6));
    const maxLat = Number((j.lat + delta).toFixed(6));

    const ring = [
      [minLon, minLat],
      [maxLon, minLat],
      [maxLon, maxLat],
      [minLon, maxLat],
      [minLon, minLat],
    ];

    return {
      junction: j,
      minLon,
      maxLon,
      minLat,
      maxLat,
      ring,
    };
  });

  const avoidPolygons: GeoJsonMultiPolygon = {
    type: 'MultiPolygon',
    coordinates: avoidBoxes.map((b) => [b.ring]),
  };

  const areasFeatures = avoidBoxes.map((b, idx) => ({
    type: 'Feature' as const,
    id: `avoid_zone_${idx + 1}`,
    geometry: {
      type: 'Polygon' as const,
      coordinates: [b.ring],
    },
    properties: {
      junctionId: b.junction.id,
      name: b.junction.name,
      congestionScore: b.junction.congestionScore,
    },
  }));

  const customModel: GraphHopperCustomModel = {
    priority: areasFeatures.map((f) => ({
      if: `in_${f.id}`,
      multiply_by: '0.05',
    })),
    speed: areasFeatures.map((f) => ({
      if: `in_${f.id}`,
      multiply_by: '0.3',
    })),
    areas: {
      type: 'FeatureCollection',
      features: areasFeatures,
    },
  };

  return {
    avoidPolygons,
    avoidBoxes,
    avoidedJunctions: congested,
    customModel,
  };
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[1] - a[1]) * Math.PI) / 180;
  const dLon = ((b[0] - a[0]) * Math.PI) / 180;
  const lat1 = (a[1] * Math.PI) / 180;
  const lat2 = (b[1] * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function pathDistanceKm(coords: [number, number][]): number {
  let total = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    total += haversineKm(coords[i], coords[i + 1]);
  }
  return Number(total.toFixed(2));
}

// Clip the segment against both coordinate intervals. Sampling misses narrow
// closures when routing providers simplify long straight roads.
function crosses(a: [number, number], b: [number, number], box: AvoidBox) {
  let enter = 0, exit = 1;
  const bounds = [[box.minLon, box.maxLon], [box.minLat, box.maxLat]];
  for (let axis = 0; axis < 2; axis++) {
    const [lo, hi] = bounds[axis];
    const delta = b[axis] - a[axis];
    if (delta === 0) {
      if (a[axis] < lo || a[axis] > hi) return false;
      continue;
    }
    const x = (lo - a[axis]) / delta, y = (hi - a[axis]) / delta;
    enter = Math.max(enter, Math.min(x, y));
    exit = Math.min(exit, Math.max(x, y));
    if (enter > exit) return false;
  }
  return true;
}

// Prefer any closure-free candidate over one with fewer ordinary junctions.
function crossingPenalty(coords: [number, number][], boxes: AvoidBox[]) {
  const hits = findIntersectedAvoidBoxes(coords, boxes);
  return hits.length + (hits.some(h => h.junction.corridor === 'manual_override') ? boxes.length + 1 : 0);
}

function findIntersectedAvoidBoxes(coords: [number, number][], avoidBoxes: AvoidBox[]): AvoidBox[] {
  if (coords.length < 2 || avoidBoxes.length === 0) return [];
  const hitIds = new Set<string>();
  const hits: AvoidBox[] = [];

  for (const box of avoidBoxes) {
    let hit = false;
    for (let i = 0; i < coords.length - 1 && !hit; i++) {
      hit = crosses(coords[i], coords[i + 1], box);
    }
    if (hit && !hitIds.has(box.junction.id)) {
      hitIds.add(box.junction.id);
      hits.push(box);
    }
  }

  return hits;
}

function computeDetourWaypoints(
  start: [number, number],
  end: [number, number],
  hitBoxes: AvoidBox[],
  sideSign: 1 | -1
): [number, number][] {
  if (hitBoxes.length === 0) return [];
  const avgLon = hitBoxes.reduce((sum, b) => sum + b.junction.lon, 0) / hitBoxes.length;
  const avgLat = hitBoxes.reduce((sum, b) => sum + b.junction.lat, 0) / hitBoxes.length;

  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const len = Math.sqrt(dx * dx + dy * dy) || 0.01;
  // Perpendicular unit vector
  const px = (-dy / len) * sideSign;
  const py = (dx / len) * sideSign;

  // Offset by ~2.5km (0.024 deg) around congested cluster
  const offsetDeg = Math.min(0.032, Math.max(0.016, len * 0.26));
  const detourMid: [number, number] = [
    Number((avgLon + px * offsetDeg).toFixed(5)),
    Number((avgLat + py * offsetDeg).toFixed(5)),
  ];

  return [detourMid];
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

interface RawRouteOutput {
  coords: [number, number][];
  durationMin: number;
  distanceKm: number;
  steps: NavigationStep[];
}

function formatOsrmInstruction(maneuverType: string, modifier: string | undefined, roadName: string): string {
  const road = roadName ? ` onto ${roadName}` : '';
  const dir = modifier ? modifier.replace(/-/g, ' ') : '';
  switch (maneuverType) {
    case 'depart':
      return roadName ? `Head ${dir || 'out'} on ${roadName}` : `Depart toward destination`;
    case 'arrive':
      return `Arrive at destination`;
    case 'roundabout':
    case 'rotary':
      return roadName ? `Take roundabout${road}` : `Enter roundabout`;
    case 'merge':
      return `Merge ${dir}${road}`.trim();
    case 'fork':
      return `Keep ${dir || 'right'} at fork${road}`;
    case 'end of road':
      return `At end of road, turn ${dir || 'right'}${road}`;
    case 'new name':
    case 'continue':
      return roadName ? `Continue onto ${roadName}` : `Continue straight`;
    case 'turn':
    default:
      return `Turn ${dir || 'ahead'}${road}`.trim();
  }
}

function buildStepsFromCoords(coords: [number, number][], totalDistKm: number, totalDurMin: number, isDetour: boolean): NavigationStep[] {
  if (coords.length < 2) return [];
  const totalMeters = Math.round(totalDistKm * 1000);
  const totalSec = Math.round(totalDurMin * 60);
  const segCount = coords.length - 1;

  return coords.map((pt, idx) => {
    const isFirst = idx === 0;
    const isLast = idx === coords.length - 1;
    const dist = isLast ? 0 : Math.max(150, Math.round(totalMeters / segCount));
    const dur = isLast ? 0 : Math.max(15, Math.round(totalSec / segCount));

    let maneuverType = 'continue';
    let modifier = 'straight';
    let roadName = isDetour ? 'Cooperative Bypass Corridor' : 'Primary Arterial Road';
    let instruction = `Continue along ${roadName}`;

    if (isFirst) {
      maneuverType = 'depart';
      roadName = 'Origin Arterial';
      instruction = `Head out toward ${isDetour ? 'StrataGrid Resilient Bypass' : 'Direct City Arterial'}`;
    } else if (isLast) {
      maneuverType = 'arrive';
      roadName = 'Destination Hub';
      instruction = 'Arrive at your destination';
    } else if (idx === 1) {
      maneuverType = 'turn';
      modifier = isDetour ? 'slight right' : 'straight';
      roadName = isDetour ? 'Bypass Ring Link' : 'Central Chokepoint Corridor';
      instruction = isDetour ? `Take slight right onto ${roadName} (avoiding congestion)` : `Continue straight on ${roadName}`;
    } else if (idx === Math.floor(coords.length / 2)) {
      maneuverType = 'continue';
      modifier = 'straight';
      roadName = isDetour ? 'Reinforced Highway Flyover' : 'Urban Intersection Chain';
      instruction = `Continue along ${roadName}`;
    } else {
      maneuverType = 'turn';
      modifier = isDetour ? 'slight left' : 'right';
      roadName = 'Destination Connector Rd';
      instruction = `Merge ${modifier} toward ${roadName}`;
    }

    return {
      id: `step-${idx + 1}`,
      instruction,
      roadName,
      maneuverType,
      modifier,
      distanceMeters: dist,
      durationSec: dur,
      location: pt,
    };
  });
}

async function queryOrsRoute(
  coords: [number, number][],
  apiKey: string,
  avoidPolygons?: GeoJsonMultiPolygon | null
): Promise<RawRouteOutput | null> {
  const payload: Record<string, unknown> = {
    coordinates: coords,
    instructions: true,
  };
  if (avoidPolygons && avoidPolygons.coordinates.length > 0) {
    payload.options = { avoid_polygons: avoidPolygons };
  }

  const res = await fetchWithTimeout('https://api.openrouteservice.org/v2/directions/driving-car/geojson', {
    method: 'POST',
    headers: {
      Authorization: apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as any;
  const feature = data?.features?.[0];
  const lineCoords = feature?.geometry?.coordinates;
  const summary = feature?.properties?.summary;

  if (!Array.isArray(lineCoords) || lineCoords.length < 2) {
    return null;
  }

  const rawSteps = feature?.properties?.segments?.[0]?.steps;
  const durationMin = Math.max(1, Math.round((summary?.duration || 1200) / 60));
  const distanceKm = Number(((summary?.distance || 10000) / 1000).toFixed(1));

  const steps: NavigationStep[] = Array.isArray(rawSteps)
    ? rawSteps.map((s: any, idx: number) => {
        const wpIdx = Array.isArray(s.way_points) ? s.way_points[0] : 0;
        const loc = (lineCoords[wpIdx] || lineCoords[0]) as [number, number];
        return {
          id: `ors-step-${idx + 1}`,
          instruction: s.instruction || 'Continue',
          roadName: s.name && s.name !== '-' ? s.name : 'Arterial Road',
          maneuverType: idx === 0 ? 'depart' : idx === rawSteps.length - 1 ? 'arrive' : 'turn',
          distanceMeters: Math.round(s.distance || 0),
          durationSec: Math.round(s.duration || 0),
          location: loc,
        };
      })
    : buildStepsFromCoords(lineCoords as [number, number][], distanceKm, durationMin, !!avoidPolygons);

  return {
    coords: lineCoords as [number, number][],
    durationMin,
    distanceKm,
    steps,
  };
}

async function queryGraphHopperRoute(
  coords: [number, number][],
  apiKey: string,
  customModel?: GraphHopperCustomModel | null
): Promise<RawRouteOutput | null> {
  const body: Record<string, unknown> = {
    points: coords,
    profile: 'car',
    points_encoded: false,
    instructions: true,
  };
  if (customModel) {
    body['ch.disable'] = true;
    body.custom_model = customModel;
  }

  const res = await fetchWithTimeout(`https://graphhopper.com/api/1/route?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as any;
  const path = data?.paths?.[0];
  const lineCoords = path?.points?.coordinates;
  if (!Array.isArray(lineCoords) || lineCoords.length < 2) {
    return null;
  }

  const durationMin = Math.max(1, Math.round((path.time || 1200000) / 60000));
  const distanceKm = Number(((path.distance || 10000) / 1000).toFixed(1));
  const rawInst = path?.instructions;
  const steps: NavigationStep[] = Array.isArray(rawInst)
    ? rawInst.map((inst: any, idx: number) => {
        const ptIdx = Array.isArray(inst.interval) ? inst.interval[0] : 0;
        const loc = (lineCoords[ptIdx] || lineCoords[0]) as [number, number];
        return {
          id: `gh-step-${idx + 1}`,
          instruction: inst.text || 'Continue',
          roadName: inst.street_name || 'Main Road',
          maneuverType: idx === 0 ? 'depart' : idx === rawInst.length - 1 ? 'arrive' : 'turn',
          distanceMeters: Math.round(inst.distance || 0),
          durationSec: Math.round((inst.time || 0) / 1000),
          location: loc,
        };
      })
    : buildStepsFromCoords(lineCoords as [number, number][], distanceKm, durationMin, !!customModel);

  return {
    coords: lineCoords as [number, number][],
    durationMin,
    distanceKm,
    steps,
  };
}

async function queryOsrmRoutes(
  waypoints: [number, number][],
  baseUrl: string,
  alternatives = true
): Promise<RawRouteOutput[]> {
  const coordStr = waypoints.map(([lon, lat]) => `${lon},${lat}`).join(';');
  const url = `${baseUrl.replace(/\/$/, '')}/route/v1/driving/${coordStr}?overview=full&geometries=geojson&steps=true&alternatives=${alternatives ? '3' : 'false'}`;

  const res = await fetchWithTimeout(url, { method: 'GET' }, 4500);
  if (!res.ok) return [];

  const data = (await res.json()) as any;
  if (data?.code !== 'Ok' || !Array.isArray(data.routes)) return [];

  return data.routes
    .filter((r: any) => Array.isArray(r?.geometry?.coordinates) && r.geometry.coordinates.length >= 2)
    .map((r: any) => {
      const parsedSteps: NavigationStep[] = [];
      const legs = Array.isArray(r.legs) ? r.legs : [];
      legs.forEach((leg: any, legIdx: number) => {
        const legSteps = Array.isArray(leg.steps) ? leg.steps : [];
        legSteps.forEach((s: any, stepIdx: number) => {
          const maneuverType = s?.maneuver?.type || 'turn';
          const modifier = s?.maneuver?.modifier;
          const roadName = s?.name || '';
          const loc = Array.isArray(s?.maneuver?.location)
            ? (s.maneuver.location as [number, number])
            : (r.geometry.coordinates[0] as [number, number]);
          parsedSteps.push({
            id: `osrm-${legIdx}-${stepIdx}`,
            instruction: formatOsrmInstruction(maneuverType, modifier, roadName),
            roadName: roadName || 'City Road',
            maneuverType,
            modifier,
            distanceMeters: Math.round(s.distance || 0),
            durationSec: Math.round(s.duration || 0),
            location: loc,
          });
        });
      });

      const durationMin = Math.max(1, Math.round((r.duration || 1200) / 60));
      const distanceKm = Number(((r.distance || 10000) / 1000).toFixed(1));

      return {
        coords: r.geometry.coordinates as [number, number][],
        durationMin,
        distanceKm,
        steps:
          parsedSteps.length > 0
            ? parsedSteps
            : buildStepsFromCoords(r.geometry.coordinates as [number, number][], distanceKm, durationMin, false),
      };
    });
}

function buildLocalFallbackRoute(
  start: [number, number],
  end: [number, number],
  avoidBoxes: AvoidBox[],
  isDetour: boolean,
  rainMm: number,
  trafficMultiplier: number
): RawRouteOutput {
  const mid: [number, number] = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2];
  const pt1: [number, number] = [start[0] * 0.65 + mid[0] * 0.35, start[1] * 0.65 + mid[1] * 0.35];
  const pt3: [number, number] = [mid[0] * 0.35 + end[0] * 0.65, mid[1] * 0.35 + end[1] * 0.65];
  const directCoords: [number, number][] = [start, pt1, mid, pt3, end];

  let coords = directCoords;
  const hits = findIntersectedAvoidBoxes(directCoords, avoidBoxes);
  if (isDetour && hits.length) {
    const side1 = computeDetourWaypoints(start, end, hits, 1);
    const side2 = computeDetourWaypoints(start, end, hits, -1);

    const cand1: [number, number][] = [
      start,
      [start[0] * 0.5 + side1[0][0] * 0.5, start[1] * 0.5 + side1[0][1] * 0.5],
      side1[0],
      [side1[0][0] * 0.5 + end[0] * 0.5, side1[0][1] * 0.5 + end[1] * 0.5],
      end,
    ];
    const cand2: [number, number][] = [
      start,
      [start[0] * 0.5 + side2[0][0] * 0.5, start[1] * 0.5 + side2[0][1] * 0.5],
      side2[0],
      [side2[0][0] * 0.5 + end[0] * 0.5, side2[0][1] * 0.5 + end[1] * 0.5],
      end,
    ];

    const hits1 = crossingPenalty(cand1, avoidBoxes);
    const hits2 = crossingPenalty(cand2, avoidBoxes);
    coords = hits1 <= hits2 ? cand1 : cand2;
  }

  const distKm = Math.max(1.2, Number((pathDistanceKm(coords) * 1.18).toFixed(1)));
  const speedKmh = rainMm > 40 ? 18 : 25;
  const durationMin = Math.max(1, Math.round(distKm / speedKmh * 60 * trafficMultiplier / 100));

  return {
    coords,
    durationMin,
    distanceKm: distKm,
    steps: buildStepsFromCoords(coords, distKm, durationMin, isDetour),
  };
}

/**
 * Stage 3: Compute baseline ("selfish") vs congestion-avoiding ("cooperative") routes via ORS / GraphHopper / OSRM.
 */
// Transparent comparison policy for the prototype. Both geometries use the
// same exposure units. One point costs 0.2 minutes in the default ranking.
function evaluate(route: RawRouteOutput, hits: AvoidBox[]) {
  const delay = Math.round(hits.reduce((sum, h) => sum + h.junction.waitTimeSec, 0) / 60);
  const minutes = Math.max(1, route.durationMin + delay);
  const blocked = hits.some(h => h.junction.corridor === 'manual_override');
  const exposure = hits.reduce((sum, h) => sum + h.junction.stressScore / 10, 0);
  const score = blocked ? 100 : Math.min(100, Math.round(route.distanceKm * 2 + exposure));
  return { minutes, delay, blocked, score, cost: minutes + score / 5 };
}

export async function computeSmartDetourRoutes(params: RoutingRequestParams): Promise<RoutingEngineResult> {
  const {
    start,
    end,
    originName = 'Origin',
    destName = 'Destination',
    corridor = 'custom_corridor',
    rainfallMm = 20,
    trafficMultiplier = 100,
    congestionThreshold = 0.75,
    avoidDeltaDeg = 0.0012,
    engine = 'auto',
    closedPoints = [],
  } = params;

  const orsKey = (params.orsApiKey || process.env.ORS_API_KEY || '').trim();
  const ghKey = (params.graphhopperApiKey || process.env.GRAPHHOPPER_API_KEY || '').trim();
  const osrmBaseUrl = (params.osrmBaseUrl || process.env.OSRM_BASE_URL || 'https://router.project-osrm.org').trim();

  // Stage 1: Predict congestion & wait time per junction
  const junctions = predictJunctionCongestion({
    rainfallMm,
    trafficMultiplier,
    threshold: congestionThreshold,
    closedPoints,
  });

  // Stage 2: Convert congested junctions into avoid_polygons + GraphHopper custom_model
  const { avoidPolygons, avoidBoxes, avoidedJunctions, customModel } = buildCongestionAvoidPolygons(junctions, {
    threshold: congestionThreshold,
    delta: avoidDeltaDeg,
  });

  const attemptedEngines: string[] = [];
  let engineUsed = 'local-detour-kernel';
  let selfishRaw: RawRouteOutput | null = null;
  let coopRaw: RawRouteOutput | null = null;

  const tryOrder: RoutingEngineProvider[] =
    engine === 'auto' ? ['ors', 'graphhopper', 'osrm', 'local'] : [engine, 'osrm', 'local'];

  for (const candidate of tryOrder) {
    if (coopRaw && selfishRaw) break;

    if (candidate === 'ors' && orsKey) {
      attemptedEngines.push('openrouteservice');
      try {
        const [baseRes, detourRes] = await Promise.all([
          queryOrsRoute([start, end], orsKey, null),
          queryOrsRoute([start, end], orsKey, avoidPolygons),
        ]);
        if (baseRes && detourRes) {
          selfishRaw = baseRes;
          coopRaw = detourRes;
          engineUsed = 'openrouteservice (avoid_polygons)';
          break;
        }
      } catch {
        // Continue to next provider
      }
    }

    if (candidate === 'graphhopper' && ghKey) {
      attemptedEngines.push('graphhopper');
      try {
        const [baseRes, detourRes] = await Promise.all([
          queryGraphHopperRoute([start, end], ghKey, null),
          queryGraphHopperRoute([start, end], ghKey, customModel),
        ]);
        if (baseRes && detourRes) {
          selfishRaw = baseRes;
          coopRaw = detourRes;
          engineUsed = 'graphhopper (custom_model)';
          break;
        }
      } catch {
        // Continue to next provider
      }
    }

    if (candidate === 'osrm') {
      attemptedEngines.push('osrm');
      try {
        const alternatives = await queryOsrmRoutes([start, end], osrmBaseUrl, true);
        if (alternatives.length > 0) {
          selfishRaw = alternatives[0];
          // Score alternatives by overlap with congested avoid boxes
          let bestAlt = alternatives[1] || alternatives[0];
          let minHits = crossingPenalty(bestAlt.coords, avoidBoxes);

          for (const alt of alternatives.slice(1)) {
            const hits = crossingPenalty(alt.coords, avoidBoxes);
            if (hits < minHits || (hits === minHits && alt.durationMin < bestAlt.durationMin)) {
              minHits = hits;
              bestAlt = alt;
            }
          }

          // If the best direct OSRM route still crosses congested junctions, route via a clean bypass waypoint
          if (minHits > 0 && findIntersectedAvoidBoxes(selfishRaw.coords, avoidBoxes).length > 0) {
            const hitBoxes = findIntersectedAvoidBoxes(selfishRaw.coords, avoidBoxes);
            const wpRight = computeDetourWaypoints(start, end, hitBoxes, 1);
            const wpLeft = computeDetourWaypoints(start, end, hitBoxes, -1);

            const [detourRight, detourLeft] = await Promise.all([
              wpRight.length > 0 ? queryOsrmRoutes([start, ...wpRight, end], osrmBaseUrl, false) : Promise.resolve([]),
              wpLeft.length > 0 ? queryOsrmRoutes([start, ...wpLeft, end], osrmBaseUrl, false) : Promise.resolve([]),
            ]);

            const detourCandidates = [...detourRight, ...detourLeft];
            for (const cand of detourCandidates) {
              const hits = crossingPenalty(cand.coords, avoidBoxes);
              if (hits < minHits || (hits === minHits && cand.durationMin < bestAlt.durationMin)) {
                minHits = hits;
                bestAlt = cand;
              }
            }
          }

          coopRaw = bestAlt;
          engineUsed = `osrm (${osrmBaseUrl.includes('project-osrm.org') ? 'public-demo' : 'self-hosted'})`;
          break;
        }
      } catch {
        // Continue to local fallback
      }
    }

    if (candidate === 'local') {
      attemptedEngines.push('local-detour-kernel');
      selfishRaw = buildLocalFallbackRoute(start, end, avoidBoxes, false, rainfallMm, trafficMultiplier);
      coopRaw = buildLocalFallbackRoute(start, end, avoidBoxes, true, rainfallMm, trafficMultiplier);
      engineUsed = 'local-detour-kernel';
      break;
    }
  }

  if (!selfishRaw) {
    selfishRaw = buildLocalFallbackRoute(start, end, avoidBoxes, false, rainfallMm, trafficMultiplier);
  }
  if (!coopRaw) {
    coopRaw = buildLocalFallbackRoute(start, end, avoidBoxes, true, rainfallMm, trafficMultiplier);
  }

  const selfishHits = findIntersectedAvoidBoxes(selfishRaw.coords, avoidBoxes);
  const coopHits = findIntersectedAvoidBoxes(coopRaw.coords, avoidBoxes);
  const avoidedNames = selfishHits
    .filter((b) => !coopHits.some((c) => c.junction.id === b.junction.id))
    .map((b) => b.junction.name);

  const direct = evaluate(selfishRaw, selfishHits);
  const alternative = evaluate(coopRaw, coopHits);
  const selfishDurationMin = direct.minutes, coopDurationMin = alternative.minutes;
  const selfishStress = direct.score, coopStress = alternative.score;
  const selfishDelayMin = direct.delay;
  const preferAlternative = !alternative.blocked && (direct.blocked || alternative.cost < direct.cost);
  const preferOriginal = !direct.blocked && !preferAlternative;
  const avoidedSet = new Set(selfishHits
    .filter(b => !coopHits.some(c => c.junction.id === b.junction.id))
    .map(b => b.junction.id));

  const enrichedJunctions: TrafficJunction[] = junctions.map((j) => {
    const isAvoided = avoidedSet.has(j.id) && !coopHits.some((h) => h.junction.id === j.id);
    return {
      ...j,
      avoided: isAvoided,
      signalState: isAvoided ? 'DIVERTED' : j.signalState,
    };
  });

  const selfishRoute: RoutedGeoOption = {
    id: `route-${corridor}-selfish`,
    name: `Normal GPS Shortcut (${originName} ➔ ${destName})`,
    type: 'selfish',
    corridor,
    color: '#991b1b',
    durationMin: selfishDurationMin,
    distanceKm: selfishRaw.distanceKm,
    avgStress: selfishStress,
    structuralImpact: selfishHits.length > 0 ? `Crosses ${selfishHits.length} Congested Junction(s)` : 'No flagged zones crossed',
    isRecommended: preferOriginal,
    blocked: direct.blocked,
    zoneCount: selfishHits.length,
    tag: selfishHits.length > 0 ? `Hits ${selfishHits[0].junction.name}` : 'No flagged zones',
    pathCoords: selfishRaw.coords,
    traversedH3: [],
    fatigueSavedPct: 0,
    co2SavedKg: 0,
    description: `Baseline shortest-path route via ${selfishHits.map((h) => h.junction.name).join(', ') || 'central intersections'} (+${selfishDelayMin}m signal wait).`,
    engineUsed,
    steps: selfishRaw.steps,
  };

  const timeDelta = selfishDurationMin - coopDurationMin;
  const coopRoute: RoutedGeoOption = {
    id: `route-${corridor}-cooperative`,
    name: `StrataGrid Smart Detour (${originName} ➔ ${destName})`,
    type: 'cooperative',
    corridor,
    color: '#00e676',
    durationMin: coopDurationMin,
    distanceKm: coopRaw.distanceKm,
    avgStress: coopStress,
    structuralImpact: alternative.blocked ? 'Closure on path' : `${coopHits.length} flagged zones`,
    isRecommended: preferAlternative,
    blocked: alternative.blocked,
    zoneCount: coopHits.length,
    tag: alternative.blocked ? 'Closure on path' : timeDelta === 0 ? 'Same ETA' :
      `${Math.abs(timeDelta)} min ${timeDelta > 0 ? 'faster' : 'slower'}`,
    pathCoords: coopRaw.coords,
    traversedH3: [],
    fatigueSavedPct: 0,
    co2SavedKg: 0,
    description:
      avoidedNames.length > 0
        ? `Routed around ${avoidedNames.length} congested zone(s) (${avoidedNames.slice(0, 2).join(', ')}) via ${engineUsed}.`
        : `No additional flagged zones avoided via ${engineUsed}.`,
    engineUsed,
    avoidedJunctions: avoidedNames,
    steps: coopRaw.steps,
  };

  const features: GeoJSON.Feature[] = [
    {
      type: 'Feature',
      id: selfishRoute.id,
      properties: {
        featureKind: 'route',
        id: selfishRoute.id,
        name: selfishRoute.name,
        type: selfishRoute.type,
        color: selfishRoute.color,
        duration: selfishRoute.durationMin,
        distance: selfishRoute.distanceKm,
        stress: selfishRoute.avgStress,
        tag: selfishRoute.tag,
        isRecommended: Number(preferOriginal),
        engineUsed,
      },
      geometry: {
        type: 'LineString',
        coordinates: selfishRoute.pathCoords,
      },
    },
    {
      type: 'Feature',
      id: coopRoute.id,
      properties: {
        featureKind: 'route',
        id: coopRoute.id,
        name: coopRoute.name,
        type: coopRoute.type,
        color: coopRoute.color,
        duration: coopRoute.durationMin,
        distance: coopRoute.distanceKm,
        stress: coopRoute.avgStress,
        tag: coopRoute.tag,
        isRecommended: Number(preferAlternative),
        engineUsed,
      },
      geometry: {
        type: 'LineString',
        coordinates: coopRoute.pathCoords,
      },
    },
    ...enrichedJunctions.map((j) => ({
      type: 'Feature' as const,
      id: j.id,
      properties: {
        featureKind: 'junction',
        id: j.id,
        name: j.name,
        district: j.district,
        congestionScore: j.congestionScore,
        waitTimeSec: j.waitTimeSec,
        stressScore: j.stressScore,
        signalState: j.signalState,
        avoided: j.avoided ? 1 : 0,
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [j.lon, j.lat],
      },
    })),
  ];

  if (avoidPolygons) {
    features.push({
      type: 'Feature',
      id: 'congestion-avoid-polygons',
      properties: {
        featureKind: 'avoid_polygons',
        threshold: congestionThreshold,
        zoneCount: avoidPolygons.coordinates.length,
      },
      geometry: avoidPolygons,
    });
  }

  return {
    routes: [selfishRoute, coopRoute],
    geojson: {
      type: 'FeatureCollection',
      features,
    },
    avoidPolygons,
    customModel,
    junctions: enrichedJunctions,
    avoidedJunctions: avoidedJunctions.filter(j => avoidedSet.has(j.id)),
    engineUsed,
    attemptedEngines,
    thresholdUsed: congestionThreshold,
    timestamp: new Date().toISOString(),
  };
}
