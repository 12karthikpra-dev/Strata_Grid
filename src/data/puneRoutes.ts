import { GeoRouteOption } from '../types';
import { PUNE_HUBS, getHubById, PuneHub } from './puneHubs';

export const PUNE_ROUTES: GeoRouteOption[] = [
  // --- CORRIDOR 1: HINJEWADI TO SHIVAJINAGAR (COMMUTER) ---
  {
    id: 'route-hinjewadi-selfish',
    name: 'Normal GPS Shortcut (Direct / Selfish)',
    type: 'selfish',
    corridor: 'hinjewadi_shivajinagar',
    color: '#991b1b', // Red alert
    durationMin: 42,
    distanceKm: 18.2,
    avgStress: 88,
    structuralImpact: 'High Pothole & Bottleneck Risk',
    isRecommended: false,
    tag: 'Funnels 5,800 Cars to Wakad Bridge',
    pathCoords: [
      [73.7389, 18.5913], // Hinjewadi Phase 1
      [73.7485, 18.5940], // Hinjewadi Flyover
      [73.7663, 18.5987], // Wakad Bridge bottleneck
      [73.7840, 18.5920], // Jagtap Dairy
      [73.8010, 18.5750], // Parihar Chowk, Aundh
      [73.8077, 18.5580], // Rajiv Gandhi Bridge
      [73.8240, 18.5440], // Pune University Circle chokepoint
      [73.8340, 18.5360], // Agricultural College
      [73.8446, 18.5314]  // Shivajinagar Sancheti
    ],
    traversedH3: [],
    fatigueSavedPct: 0,
    co2SavedKg: 0,
    description:
      'Standard navigation blindly funnels 5,800+ commuters onto the narrow Wakad viaduct and older Aundh road, causing major traffic jams and severe road breakdown.'
  },
  {
    id: 'route-hinjewadi-cooperative',
    name: 'StrataGrid Smart AI (Balanced & Road-Protective)',
    type: 'cooperative',
    corridor: 'hinjewadi_shivajinagar',
    color: '#00e676', // Neon green
    durationMin: 38,
    distanceKm: 20.4,
    avgStress: 34,
    structuralImpact: 'Smooth Flow (Road Protected)',
    isRecommended: true,
    tag: 'AI Flow via Pashan-Sus Bypass',
    pathCoords: [
      [73.7389, 18.5913], // Hinjewadi Phase 1
      [73.7510, 18.5720], // Sus Road link
      [73.7680, 18.5580], // Sus Village bypass
      [73.7820, 18.5420], // Pashan Circle (Reinforced asphalt)
      [73.8050, 18.5340], // Pashan-Panchawati link
      [73.8270, 18.5280], // Senapati Bapat Marg
      [73.8446, 18.5314]  // Shivajinagar Central
    ],
    traversedH3: [],
    fatigueSavedPct: 62,
    co2SavedKg: 4.8,
    description:
      'AI dynamically splits 45% of cars onto the stronger Pashan highway corridor. Drivers save 4 minutes while cutting road wear by 62%!'
  },

  // --- CORRIDOR 2: PCCOE / PCMC TO HADAPSAR (FREIGHT & HEAVY VEHICLE) ---
  {
    id: 'route-pcmc-selfish',
    name: 'Direct Urban Cut-Through (Heavy Freight Shortcut)',
    type: 'selfish',
    corridor: 'pcmc_freight',
    color: '#7F1D1D',
    durationMin: 55,
    distanceKm: 24.1,
    avgStress: 93,
    structuralImpact: 'Critical Degradation',
    isRecommended: false,
    tag: '50-Ton Trucks in Residential Streets',
    pathCoords: [
      [73.7615, 18.6517], // PCCOE / Akurdi Sector 26
      [73.7740, 18.6410], // Chinchwad Station
      [73.8070, 18.6250], // Pimpri Grade Separator
      [73.8280, 18.5830], // Dapodi Bridge
      [73.8446, 18.5314], // Shivajinagar Core
      [73.8580, 18.5018], // Swargate Chokepoint
      [73.8940, 18.5030], // Fatimanagar
      [73.9260, 18.5089]  // Hadapsar Industrial Hub
    ],
    traversedH3: [],
    fatigueSavedPct: 0,
    co2SavedKg: 0,
    description:
      'Heavy 50-ton freight trucks cut through residential neighborhoods and historic city bridges, crushing asphalt foundations and causing road collapse.'
  },
  {
    id: 'route-pcmc-cooperative',
    name: 'StrataGrid Heavy-Freight Ring Highway',
    type: 'cooperative',
    corridor: 'pcmc_freight',
    color: '#00e676',
    durationMin: 48,
    distanceKm: 29.8,
    avgStress: 28,
    structuralImpact: 'Smooth Freight Bypass',
    isRecommended: true,
    tag: 'Reinforced 6-Lane Industrial Highway Ring',
    pathCoords: [
      [73.7615, 18.6517], // PCCOE / Akurdi
      [73.7850, 18.6650], // Spine Road Expressway
      [73.8240, 18.6690], // Moshi Toll Plaza
      [73.8760, 18.6480], // Alandi Ring Road
      [73.9280, 18.6010], // Wagholi Outer Link
      [73.9510, 18.5440], // Mundhwa-Kharadi Bypass
      [73.9260, 18.5089]  // Hadapsar Freight Depot
    ],
    traversedH3: [],
    fatigueSavedPct: 78,
    co2SavedKg: 11.2,
    description:
      'Enforces smart freight routing via the heavy-duty outer Spine Road highway. Keeps neighborhood streets peaceful and cuts road damage by 78%.'
  }
];

// Helper to compute haversine distance in KM
export function computeDistanceKm(coord1: [number, number], coord2: [number, number]): number {
  const [lng1, lat1] = coord1;
  const [lng2, lat2] = coord2;
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

// Generate realistic road waypoints between ANY two Pune hubs
export function generateWaypointsBetween(
  origin: PuneHub,
  destination: PuneHub,
  isCooperative: boolean
): [number, number][] {
  const start = origin.coords;
  const end = destination.coords;

  // Intermediate anchors that naturally route traffic in Pune
  const midX = (start[0] + end[0]) / 2;
  const midY = (start[1] + end[1]) / 2;

  if (isCooperative) {
    // Cooperative routes divert to outer perimeter expressways (NH48 Bypass, Spine Road, Ring Road)
    // Offset outwards from city center [73.8567, 18.5204]
    const centerLng = 73.8450;
    const centerLat = 18.5300;
    const offsetX = (midX - centerLng) * 0.35;
    const offsetY = (midY - centerLat) * 0.35;

    const pt1: [number, number] = [start[0] * 0.7 + midX * 0.3 + offsetX, start[1] * 0.7 + midY * 0.3 + offsetY];
    const pt2: [number, number] = [midX + offsetX * 1.2, midY + offsetY * 1.2];
    const pt3: [number, number] = [midX * 0.3 + end[0] * 0.7 + offsetX * 0.6, midY * 0.3 + end[1] * 0.7 + offsetY * 0.6];

    return [start, pt1, pt2, pt3, end];
  } else {
    // Selfish routes cut straight through internal city center and congested intersections
    const pt1: [number, number] = [start[0] * 0.65 + midX * 0.35, start[1] * 0.65 + midY * 0.35];
    const pt2: [number, number] = [midX, midY];
    const pt3: [number, number] = [midX * 0.35 + end[0] * 0.65, midY * 0.35 + end[1] * 0.65];

    return [start, pt1, pt2, pt3, end];
  }
}

// Generate dynamic routes for ANY origin and destination with live weather and traffic adaptation
export function generateDynamicCorridor(
  originId: string,
  destinationId: string,
  rainMm: number = 20,
  trafficMultiplier: number = 100
): GeoRouteOption[] {
  // If matched with standard preset, return high-fidelity predefined routes
  if (originId === 'hinjewadi' && destinationId === 'shivajinagar') {
    return getRoutesForCorridor('hinjewadi_shivajinagar');
  }
  if (originId === 'pccoe' && destinationId === 'hadapsar') {
    return getRoutesForCorridor('pcmc_freight');
  }

  const origin = getHubById(originId);
  const destination = getHubById(destinationId);
  const straightDist = computeDistanceKm(origin.coords, destination.coords);

  // Weather & traffic stress penalty
  const rainPenalty = Math.min(30, Math.round(rainMm * 0.32));
  const trafficFactor = trafficMultiplier / 100;

  // 1. Selfish Route (Bottleneck Shortcut)
  const selfishCoords = generateWaypointsBetween(origin, destination, false);
  const selfishDist = Number((straightDist * 1.25).toFixed(1));
  const selfishSpeedKmh = rainMm > 40 ? 18 : rainMm > 15 ? 24 : 28;
  const selfishDuration = Math.round((selfishDist / selfishSpeedKmh) * 60 * trafficFactor);
  const selfishStress = Math.min(98, Math.round(68 + rainPenalty + (trafficMultiplier - 100) * 0.25));

  // 2. Cooperative Route (AI Balanced)
  const coopCoords = generateWaypointsBetween(origin, destination, true);
  const coopDist = Number((straightDist * 1.38).toFixed(1));
  const coopSpeedKmh = rainMm > 40 ? 34 : rainMm > 15 ? 42 : 48; // Free-flow bypass highway
  const coopDuration = Math.max(12, Math.round((coopDist / coopSpeedKmh) * 60 * (trafficFactor * 0.82)));
  const coopStress = Math.max(22, Math.round(30 + rainPenalty * 0.35));

  const timeSaved = Math.max(2, selfishDuration - coopDuration);
  const fatigueSaved = Math.min(85, Math.max(45, Math.round(100 - (coopStress / selfishStress) * 100)));

  return [
    {
      id: `route-${originId}-${destinationId}-selfish`,
      name: `Normal GPS Shortcut (${origin.name} ➔ ${destination.name})`,
      type: 'selfish',
      corridor: `${originId}_${destinationId}`,
      color: '#991b1b',
      durationMin: selfishDuration,
      distanceKm: selfishDist,
      avgStress: selfishStress,
      structuralImpact: selfishStress > 75 ? 'Pothole & Traffic Risk' : 'Elevated Road Wear',
      isRecommended: false,
      tag: 'Dense Urban Shortcut',
      pathCoords: selfishCoords,
      traversedH3: [],
      fatigueSavedPct: 0,
      co2SavedKg: 0,
      description: `Direct GPS path through city center. Overloads local intersections and accelerates pavement breakdown (${selfishStress}% stress).`
    },
    {
      id: `route-${originId}-${destinationId}-cooperative`,
      name: `StrataGrid Smart AI (${origin.name} ➔ ${destination.name})`,
      type: 'cooperative',
      corridor: `${originId}_${destinationId}`,
      color: '#00e676',
      durationMin: coopDuration,
      distanceKm: coopDist,
      avgStress: coopStress,
      structuralImpact: 'Smooth Highway Bypass',
      isRecommended: true,
      tag: `AI Flow (${timeSaved} mins faster)`,
      pathCoords: coopCoords,
      traversedH3: [],
      fatigueSavedPct: fatigueSaved,
      co2SavedKg: Number((straightDist * 0.28).toFixed(1)),
      description: `AI-guided route via reinforced bypass corridors. Saves ${timeSaved} minutes and reduces road damage by ${fatigueSaved}%!`
    }
  ];
}

export function getRoutesForCorridor(corridor: string): GeoRouteOption[] {
  const match = PUNE_ROUTES.filter((r) => r.corridor === corridor);
  if (match.length > 0) return match;
  // If not matched, generate dynamically from corridor name
  const parts = corridor.split('_');
  if (parts.length >= 2) {
    return generateDynamicCorridor(parts[0], parts[1]);
  }
  return PUNE_ROUTES.slice(0, 2);
}

export function routesToGeoJson(routes: GeoRouteOption[], activeRouteId?: string): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: routes.map((r) => ({
      type: 'Feature',
      id: r.id,
      properties: {
        id: r.id,
        name: r.name,
        type: r.type,
        color: r.color,
        duration: r.durationMin,
        distance: r.distanceKm,
        stress: r.avgStress,
        tag: r.tag,
        isRecommended: r.isRecommended ? 1 : 0,
        isSelected: activeRouteId ? (r.id === activeRouteId ? 1 : 0) : r.isRecommended ? 1 : 0
      },
      geometry: {
        type: 'LineString',
        coordinates: r.pathCoords
      }
    }))
  };
}
