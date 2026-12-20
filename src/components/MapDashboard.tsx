import { chooseRoute, type Preference } from '../utils/routePolicy';
﻿import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { Map as MapLibreMap, GeoJSONSource, Marker as MapLibreMarker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

// Configure MapLibre Web Worker for Vite
if (typeof (maplibregl as any).setWorkerUrl === 'function') {
  (maplibregl as any).setWorkerUrl(workerUrl);
}
import {
  Sliders,
  Navigation,
  Terminal,
  Layers,
  Play,
  Pause,
  Square,
  RotateCcw,
  Globe,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles
} from 'lucide-react';
import { generatePuneH3Grid, generateRouteH3Cells, cellsToGeoJson } from '../data/puneHexGrid';
import { PUNE_ROUTES, getRoutesForCorridor, routesToGeoJson, generateDynamicCorridor } from '../data/puneRoutes';
import { PUNE_HUBS, getHubById, PuneHub } from '../data/puneHubs';
import { fetchLivePuneWeather, getPresetWeather, LiveWeatherData } from '../services/liveWeatherService';
import { PuneHexCell, GridMode, GeoRouteOption, NavigationStep, TerminalLog as TerminalLogType, DemoScenarioStep } from '../types';
import { StatusBar } from './panels/StatusBar';
import { ControlPanel } from './panels/ControlPanel';
import { HexInspector } from './panels/HexInspector';
import { RouteCompare } from './panels/RouteCompare';
import { TerminalLog } from './panels/TerminalLog';
import { ScenarioOverlay } from './panels/ScenarioOverlay';
import { RoutePlannerModal } from './panels/RoutePlannerModal';
import { RouteRecommendationCard } from './panels/RouteRecommendationCard';
import { NavigationHud } from './panels/NavigationHud';
import { TokenModal, BasemapStyleKey, BASEMAP_STYLES } from './panels/TokenModal';
import { DigitalTwinFallback } from './DigitalTwinFallback';
import { useDemoScenario } from '../hooks/useDemoScenario';
import { applyMapboxAtmosphere, TimeOfDay } from '../hooks/useTimeOfDay';
import {
  createTrafficFleet,
  particlesToGeoJson,
  precalculateRouteLengths,
  interpolatePosition,
  TrafficParticle
} from '../utils/trafficSimulation';

interface MapDashboardProps {
  onAskAiAboutCell?: (cell: PuneHexCell) => void;
}

// ─── Free & Open Light Map Tile Providers (OpenFreeMap & ESRI — Zero Keys Required) ───
const OFM_POSITRON_URL = 'https://tiles.openfreemap.org/styles/positron';
const OFM_LIBERTY_URL = 'https://tiles.openfreemap.org/styles/liberty';

const ESRI_LIGHT_STYLE: any = {
  version: 8,
  name: 'ESRI World Street Map (Light)',
  sources: {
    'esri-light-tiles': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}'
      ],
      tileSize: 256,
      attribution: '© Esri, HERE, Garmin, © OpenStreetMap contributors'
    }
  },
  layers: [
    { id: 'esri-light-base', type: 'raster', source: 'esri-light-tiles', minzoom: 0, maxzoom: 18 }
  ]
};

type DockTab = 'none' | 'control' | 'routes' | 'logs' | 'scenario';

export const MapDashboard: React.FC<MapDashboardProps> = ({ onAskAiAboutCell }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [mapInstance, setMapInstance] = useState<MapLibreMap | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [webGlSupported, setWebGlSupported] = useState(true);

  // Basemap style state (Always Light Mode: OpenFreeMap Liberty by default — zero API keys)
  const [basemapStyleKey, setBasemapStyleKey] = useState<BasemapStyleKey>(() => {
    try {
      localStorage.removeItem('stratagrid_carto_key');
      localStorage.removeItem('stratagrid_basemap_provider');
      const stored = localStorage.getItem('stratagrid_basemap_style');
      if (stored === 'openfreemap-liberty' || stored === 'openfreemap-positron' || stored === 'esri-light') {
        return stored;
      }
      localStorage.setItem('stratagrid_basemap_style', 'openfreemap-liberty');
    } catch {}
    return 'openfreemap-liberty';
  });

  // Settings modal state
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);

  // Unified Presentation Side Dock state (Starts MINIMIZED by default)
  const [activeDockTab, setActiveDockTab] = useState<DockTab>('none');
  const [isZenMode, setIsZenMode] = useState<boolean>(false);

  // Simulation controls state
  const [rainfallMm, setRainfallMm] = useState(20);
  const [trafficMultiplier, setTrafficMultiplier] = useState(100);
  const [gridMode, setGridMode] = useState<GridMode>('driver');
  const [selectedCorridor, setSelectedCorridor] = useState<string>('hinjewadi_shivajinagar');
  const [show3DBuildings, setShow3DBuildings] = useState(true);

  // Dynamic Route Corridor & Hubs across Pune Metro
  const [originHubId, setOriginHubId] = useState<string>('hinjewadi');
  const [destinationHubId, setDestinationHubId] = useState<string>('shivajinagar');
  const [isGridCorridorScoped, setIsGridCorridorScoped] = useState<boolean>(true);
  const [liveWeather, setLiveWeather] = useState<LiveWeatherData | null>(null);
  const [isRoutePlannerOpen, setIsRoutePlannerOpen] = useState<boolean>(false);

  // Backend Routing Engine State (ORS / GraphHopper / OSRM + Avoid Zones + Live Signals)
  const [preference, setPreference] = useState<Preference>('comfort');
  const [backendRoutes, setBackendRoutes] = useState<GeoRouteOption[] | null>(null);
  const [avoidPolygonsGeoJson, setAvoidPolygonsGeoJson] = useState<GeoJSON.FeatureCollection>({
    type: 'FeatureCollection',
    features: []
  });
  const [junctionSignalsGeoJson, setJunctionSignalsGeoJson] = useState<GeoJSON.FeatureCollection>({
    type: 'FeatureCollection',
    features: []
  });

  // Inspection and routing state
  const [selectedCellId, setSelectedCellId] = useState<string | null>(null);
  const [closedCellIds, setClosedCellIds] = useState<Set<string>>(new Set());
  const [activeRouteId, setActiveRouteId] = useState<string>('route-hinjewadi-cooperative');

  // Google-Maps-style Turn-by-Turn Navigation Mode state
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [isDriving, setIsDriving] = useState<boolean>(false);
  const [isFollowCamera, setIsFollowCamera] = useState<boolean>(true);
  const [navProgress, setNavProgress] = useState<number>(0);
  const [navStepIndex, setNavStepIndex] = useState<number>(0);
  const navMarkerRef = useRef<MapLibreMarker | null>(null);
  const endpointMarkersRef = useRef<MapLibreMarker[]>([]);

  // Time of day state
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');

  // Chokepoint HTML Markers ref
  const chokepointMarkersRef = useRef<MapLibreMarker[]>([]);

  // Particle simulation refs
  const particlesRef = useRef<TrafficParticle[]>([]);
  const animFrameIdRef = useRef<number | null>(null);

  // Terminal log state
  const [logs, setLogs] = useState<TerminalLogType[]>([
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: 'StrataGrid Kernel active. MapLibre GL 3D WebGL engine initialized.'
    },
    {
      id: 'init-2',
      timestamp: new Date().toLocaleTimeString(),
      level: 'success',
      message: 'OpenFreeMap Dark vector tiles active (openfreemap.org) — Zero API keys required.'
    },
    {
      id: 'init-3',
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: 'H3 Resolution-8 spatial grid: 320 hex cells mapped across Pune Metro.'
    }
  ]);

  const addLog = useCallback((message: string, level: TerminalLogType['level'] = 'info') => {
    setLogs((prev) => [
      ...prev,
      {
        id: `log-${Date.now()}-${Math.random()}`,
        timestamp: new Date().toLocaleTimeString(),
        level,
        message
      }
    ]);
  }, []);

  // Demo Scenario Handler
  const handleScenarioStepChange = useCallback(
    (step: DemoScenarioStep) => {
      setRainfallMm(step.rainfallMm);
      setTrafficMultiplier(step.trafficMultiplier);
      setSelectedCorridor(step.corridor);
      if (step.corridor === 'hinjewadi_shivajinagar') {
        setOriginHubId('hinjewadi');
        setDestinationHubId('shivajinagar');
      } else if (step.corridor === 'pcmc_freight') {
        setOriginHubId('pccoe');
        setDestinationHubId('hadapsar');
      }
      setActiveRouteId(step.activeRouteId);
      setTimeOfDay(step.timeOfDay);
      addLog(step.systemLog, step.id === 3 ? 'alert' : step.id === 4 ? 'success' : 'info');
      if (step.highlightedHexId) {
        setSelectedCellId(step.highlightedHexId);
      }
    },
    [addLog]
  );

  const {
    isPlaying: isPlayingScenario,
    isPaused: isScenarioPaused,
    currentStepIndex,
    currentStep,
    totalSteps,
    progressPct,
    speedMultiplier,
    setSpeedMultiplier,
    togglePause,
    startScenario,
    stopScenario,
    nextStep,
    prevStep,
    goToStep
  } = useDemoScenario(handleScenarioStepChange);

  // Dynamic route calculation for any pair of Pune hubs (instant local baseline + backend ORS/OSRM detour override)
  const fallbackRoutes = useMemo(() => {
    if (selectedCorridor === 'hinjewadi_shivajinagar' && originHubId === 'hinjewadi' && destinationHubId === 'shivajinagar') {
      return getRoutesForCorridor('hinjewadi_shivajinagar');
    }
    if (selectedCorridor === 'pcmc_freight' && originHubId === 'pccoe' && destinationHubId === 'hadapsar') {
      return getRoutesForCorridor('pcmc_freight');
    }
    return generateDynamicCorridor(originHubId, destinationHubId, rainfallMm, trafficMultiplier);
  }, [originHubId, destinationHubId, selectedCorridor, rainfallMm, trafficMultiplier]);

  const activeRoutes = useMemo(() => {
    if (!isPlayingScenario && backendRoutes && backendRoutes.length > 0) {
      return backendRoutes;
    }
    if (isPlayingScenario) return fallbackRoutes;
    return fallbackRoutes.map(route => ({
      ...route, blocked: closedCellIds.size > 0, isRecommended: false,
      tag: 'Demo geometry', description: 'Illustrative preview only'
    }));
  }, [isPlayingScenario, backendRoutes, fallbackRoutes, closedCellIds]);

  // Fetch road-snapped detour routes, avoid_polygons, and live junction signal statuses from backend
  useEffect(() => {
    if (isPlayingScenario) return;
    setBackendRoutes(null);
    setAvoidPolygonsGeoJson({ type: 'FeatureCollection', features: [] });
    setJunctionSignalsGeoJson({ type: 'FeatureCollection', features: [] });
    const originHub = getHubById(originHubId);
    const destHub = getHubById(destinationHubId);
    if (!originHub || !destHub) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const rawGrid = generatePuneH3Grid(rainfallMm, trafficMultiplier);
        const closedPoints = rawGrid
          .filter((c) => closedCellIds.has(c.h3Index))
          .map((c) => ({ lon: c.centroid[0], lat: c.centroid[1], name: c.name }));

        const res = await fetch('/api/routing/route', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            start: originHub.coords,
            end: destHub.coords,
            originName: originHub.name,
            destName: destHub.name,
            corridor: `${originHubId}_${destinationHubId}`,
            rainfallMm,
            trafficMultiplier,
            threshold: 0.75,
            closedPoints
          })
        });

        if (!res.ok) return;
        const data = await res.json();
        if (controller.signal.aborted) return;

        if (Array.isArray(data.routes) && data.routes.length > 0) {
          setBackendRoutes(data.routes);
        }

        if (data.avoidPolygons) {
          setAvoidPolygonsGeoJson({
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: { threshold: data.thresholdUsed ?? 0.75 },
                geometry: data.avoidPolygons
              }
            ]
          });
        } else {
          setAvoidPolygonsGeoJson({ type: 'FeatureCollection', features: [] });
        }

        if (Array.isArray(data.junctions)) {
          setJunctionSignalsGeoJson({
            type: 'FeatureCollection',
            features: data.junctions.map((j: any) => ({
              type: 'Feature',
              id: j.id,
              properties: {
                id: j.id,
                name: j.name,
                signalState: j.signalState,
                congestionScore: j.congestionScore,
                waitTimeSec: j.waitTimeSec
              },
              geometry: {
                type: 'Point',
                coordinates: [j.lon, j.lat]
              }
            }))
          });
        }

        if (data.engineUsed) {
          const avoidedCount = Array.isArray(data.avoidedJunctions) ? data.avoidedJunctions.length : 0;
          addLog(
            `Routing Engine [${data.engineUsed}]: ${avoidedCount} flagged zone(s) bypassed.`,
            'success'
          );
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          console.debug('Backend routing fallback to client routes:', err);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [originHubId, destinationHubId, rainfallMm, trafficMultiplier, closedCellIds, isPlayingScenario, addLog]);

  useEffect(() => {
    if (!isPlayingScenario && backendRoutes?.length) {
      const preferred = chooseRoute(backendRoutes, preference);
      setActiveRouteId((preferred || backendRoutes[0]).id);
    }
  }, [backendRoutes, preference, isPlayingScenario]);

  const activeRoute = useMemo(() => {
    return activeRoutes.find((r) => r.id === activeRouteId) || activeRoutes[0] || null;
  }, [activeRoutes, activeRouteId]);

  // Keep activeRouteId aligned when corridor changes
  useEffect(() => {
    if (activeRoutes.length > 0 && !activeRoutes.some((r) => r.id === activeRouteId)) {
      setActiveRouteId(activeRoutes[0].id);
    }
  }, [activeRoutes, activeRouteId]);

  // Compute live Pune H3 cells: strictly along route paths when corridor-scoped (zero off-route hexes)
  const cells: PuneHexCell[] = useMemo(() => {
    const routePaths =
      isNavigating && activeRoute?.pathCoords?.length
        ? [activeRoute.pathCoords]
        : activeRoutes.map((r) => r.pathCoords).filter((p) => p && p.length > 1);

    const rawCells =
      isGridCorridorScoped && routePaths.length > 0
        ? generateRouteH3Cells(routePaths, rainfallMm, trafficMultiplier, 8)
        : generatePuneH3Grid(rainfallMm, trafficMultiplier);

    return rawCells.map((cell) => {
      if (closedCellIds.has(cell.h3Index)) {
        return {
          ...cell,
          isClosed: true,
          calculatedStress: 100,
          potholeRisk: 'Critical' as const
        };
      }
      return cell;
    });
  }, [rainfallMm, trafficMultiplier, closedCellIds, isGridCorridorScoped, activeRoutes, activeRoute, isNavigating]);

  const selectedCell = useMemo(() => {
    if (!selectedCellId) return null;
    return cells.find((c) => c.h3Index === selectedCellId) || null;
  }, [selectedCellId, cells]);

  const avgStress = useMemo(() => {
    if (cells.length === 0) return 0;
    const total = cells.reduce((acc, c) => acc + c.calculatedStress, 0);
    return Math.round(total / cells.length);
  }, [cells]);

  // Check WebGL Support
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const supported = !!(
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
      );
      setWebGlSupported(supported);
    } catch {
      setWebGlSupported(false);
    }
  }, []);

  // Apply atmosphere whenever timeOfDay changes
  useEffect(() => {
    if (mapInstance) {
      applyMapboxAtmosphere(mapInstance, timeOfDay);
    }
  }, [mapInstance, timeOfDay]);

  // Update H3 Layer GeoJSON whenever cells change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    const source = map.getSource('h3-grid') as GeoJSONSource;
    if (source) {
      source.setData(cellsToGeoJson(cells));
    }
  }, [cells, isMapReady]);

  // Update Route Layer GeoJSON whenever corridor or activeRoute changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    const source = map.getSource('pune-routes') as GeoJSONSource;
    if (source) {
      source.setData(routesToGeoJson(activeRoutes, activeRouteId));
    }
  }, [activeRoutes, activeRouteId, isMapReady]);

  // Update Congestion Avoid Zones & Live Junction Signal Layers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    const avoidSource = map.getSource('avoid-zones') as GeoJSONSource;
    if (avoidSource) {
      avoidSource.setData(avoidPolygonsGeoJson);
    }

    const signalsSource = map.getSource('junction-signals') as GeoJSONSource;
    if (signalsSource) {
      signalsSource.setData(junctionSignalsGeoJson);
    }
  }, [avoidPolygonsGeoJson, junctionSignalsGeoJson, isMapReady]);

  // Toggle 3D Extrusion vs 2D Flat Hexagons
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    if (map.getLayer('h3-hex-extrusion') && map.getLayer('h3-hex-fill')) {
      map.setLayoutProperty('h3-hex-extrusion', 'visibility', show3DBuildings ? 'visible' : 'none');
      map.setLayoutProperty('h3-hex-fill', 'visibility', show3DBuildings ? 'none' : 'visible');
    }
  }, [show3DBuildings, isMapReady]);

  // Resolve active map style (always light mode)
  const getStyleForMap = useCallback((key: BasemapStyleKey) => {
    switch (key) {
      case 'openfreemap-positron':
        return OFM_POSITRON_URL;
      case 'esri-light':
        return ESRI_LIGHT_STYLE;
      case 'openfreemap-liberty':
      default:
        return OFM_LIBERTY_URL;
    }
  }, []);

  // Initialize MapLibre GL 3D Map with OpenFreeMap vector tiles
  useEffect(() => {
    if (!mapContainerRef.current || !webGlSupported) return;

    let map: MapLibreMap;
    try {
      const activeStyle = getStyleForMap(basemapStyleKey);
      map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: activeStyle,
        center: [73.8050, 18.5650], // Pune Metro
        zoom: 12.0,
        pitch: 52, // 3D Isometric View
        bearing: -15
      });
    } catch (err) {
      console.error('Failed to initialize MapLibre GL:', err);
      setWebGlSupported(false);
      return;
    }

    mapRef.current = map;

    // Add navigation controls at bottom-right
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');

    let isInitialized = false;
    let fallbackTimer: any = null;

    const onMapReady = () => {
      if (isInitialized || !mapRef.current) return;
      isInitialized = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);

      const m = mapRef.current;
      // 1. Add H3 Hexagonal Grid GeoJSON Source
      if (!map.getSource('h3-grid')) {
        map.addSource('h3-grid', {
          type: 'geojson',
          data: cellsToGeoJson(cells)
        });

        // 3D Hexagon Column Extrusion Layer (proportional to stress score)
        map.addLayer({
          id: 'h3-hex-extrusion',
          type: 'fill-extrusion',
          source: 'h3-grid',
          layout: {
            visibility: 'visible'
          },
          paint: {
            'fill-extrusion-color': [
              'case',
              ['==', ['get', 'isClosed'], 1],
              '#7F1D1D',
              ['>=', ['get', 'stress'], 86],
              '#991b1b', // Ruby Red for high stress
              ['>=', ['get', 'stress'], 70],
              '#C2410C', // Bronze Saffron
              ['>=', ['get', 'stress'], 45],
              '#00e676', // Neon Green — moderate stress
              '#052e1c'  // Deep Emerald
            ],
            'fill-extrusion-height': [
              'interpolate',
              ['linear'],
              ['get', 'stress'],
              0, 8,
              100, 68
            ],
            'fill-extrusion-base': 0,
            'fill-extrusion-opacity': 0.45
          }
        });

        // 2D Flat Fill Layer for Hexagons (used when 3D extrusion is toggled off)
        map.addLayer({
          id: 'h3-hex-fill',
          type: 'fill',
          source: 'h3-grid',
          layout: {
            visibility: 'none'
          },
          paint: {
            'fill-color': [
              'case',
              ['==', ['get', 'isClosed'], 1],
              '#7F1D1D',
              ['>=', ['get', 'stress'], 86],
              '#991b1b',
              ['>=', ['get', 'stress'], 70],
              '#C2410C',
              ['>=', ['get', 'stress'], 45],
              '#15803d',
              '#052e1c'
            ],
            'fill-opacity': [
              'case',
              ['==', ['get', 'isClosed'], 1],
              0.80,
              ['>=', ['get', 'stress'], 70],
              0.65,
              0.40
            ]
          }
        });

        // Hexagon Wireframe Line Layer — Neon Green
        map.addLayer({
          id: 'h3-hex-line',
          type: 'line',
          source: 'h3-grid',
          paint: {
            'line-color': '#00e676',
            'line-width': 1.2,
            'line-opacity': 0.70
          }
        });
      }

      // 2. Add Routes GeoJSON Source (Google-Maps-style casing + highlighted core)
      if (!map.getSource('pune-routes')) {
        map.addSource('pune-routes', {
          type: 'geojson',
          data: routesToGeoJson(activeRoutes, activeRouteId)
        });

        // Outer glow for selected route
        map.addLayer({
          id: 'routes-glow',
          type: 'line',
          source: 'pune-routes',
          layout: {
            'line-join': 'round',
            'line-cap': 'round'
          },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['case', ['==', ['get', 'isSelected'], 1], 16, 8],
            'line-opacity': ['case', ['==', ['get', 'isSelected'], 1], 0.42, 0.14],
            'line-blur': 6
          }
        });

        // Dark outer border casing for crisp road contrast (both Original & Suggested clearly visible)
        map.addLayer({
          id: 'routes-casing',
          type: 'line',
          source: 'pune-routes',
          layout: {
            'line-join': 'round',
            'line-cap': 'round'
          },
          paint: {
            'line-color': ['case', ['==', ['get', 'type'], 'cooperative'], '#022c22', '#450a0a'],
            'line-width': ['case', ['==', ['get', 'isSelected'], 1], 10.5, 7.5],
            'line-opacity': ['case', ['==', ['get', 'isSelected'], 1], 0.95, 0.75]
          }
        });

        // Core route lines
        map.addLayer({
          id: 'routes-line',
          type: 'line',
          source: 'pune-routes',
          layout: {
            'line-join': 'round',
            'line-cap': 'round'
          },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['case', ['==', ['get', 'isSelected'], 1], 6.5, 4.5],
            'line-opacity': ['case', ['==', ['get', 'isSelected'], 1], 1.0, 0.85]
          }
        });
      }

      // 3. Add Live Traffic Vehicle Particles Source & Layers
      if (!map.getSource('traffic-vehicles')) {
        map.addSource('traffic-vehicles', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: []
          }
        });

        // Vehicle Glow Layer
        map.addLayer({
          id: 'traffic-vehicles-glow',
          type: 'circle',
          source: 'traffic-vehicles',
          paint: {
            'circle-radius': 11,
            'circle-color': ['get', 'color'],
            'circle-opacity': 0.55,
            'circle-blur': 0.85
          }
        });

        // Vehicle Core Layer
        map.addLayer({
          id: 'traffic-vehicles-core',
          type: 'circle',
          source: 'traffic-vehicles',
          paint: {
            'circle-radius': ['get', 'size'],
            'circle-color': ['get', 'color'],
            'circle-stroke-width': 1.8,
            'circle-stroke-color': '#FFFFFF'
          }
        });
      }

      // 4. Add Congestion Avoid Zones (MultiPolygon from Routing Middleware)
      if (!map.getSource('avoid-zones')) {
        map.addSource('avoid-zones', {
          type: 'geojson',
          data: avoidPolygonsGeoJson
        });

        map.addLayer({
          id: 'avoid-zones-fill',
          type: 'fill',
          source: 'avoid-zones',
          paint: {
            'fill-color': '#ef4444',
            'fill-opacity': 0.24
          }
        });

        map.addLayer({
          id: 'avoid-zones-outline',
          type: 'line',
          source: 'avoid-zones',
          paint: {
            'line-color': '#f97316',
            'line-width': 2,
            'line-dasharray': [2, 2],
            'line-opacity': 0.9
          }
        });
      }

      // 5. Add Live Junction Signal Status Layer
      if (!map.getSource('junction-signals')) {
        map.addSource('junction-signals', {
          type: 'geojson',
          data: junctionSignalsGeoJson
        });

        map.addLayer({
          id: 'junction-signals-glow',
          type: 'circle',
          source: 'junction-signals',
          paint: {
            'circle-radius': 10,
            'circle-color': [
              'match',
              ['get', 'signalState'],
              'RED_CONGESTED', '#ef4444',
              'AMBER', '#f59e0b',
              'DIVERTED', '#38bdf8',
              '#00e676'
            ],
            'circle-opacity': 0.35,
            'circle-blur': 0.6
          }
        });

        map.addLayer({
          id: 'junction-signals-core',
          type: 'circle',
          source: 'junction-signals',
          paint: {
            'circle-radius': 4.5,
            'circle-color': [
              'match',
              ['get', 'signalState'],
              'RED_CONGESTED', '#ef4444',
              'AMBER', '#f59e0b',
              'DIVERTED', '#38bdf8',
              '#00e676'
            ],
            'circle-stroke-width': 1.5,
            'circle-stroke-color': '#050d1a'
          }
        });

        map.on('click', 'junction-signals-core', (e: any) => {
          const feat = e.features?.[0];
          if (!feat) return;
          const props = feat.properties || {};
          addLog(
            `Signal [${props.name}]: ${props.signalState} | Congestion ${Math.round((props.congestionScore || 0) * 100)}% | Wait ${props.waitTimeSec || 0}s`,
            props.signalState === 'RED_CONGESTED' ? 'alert' : 'info'
          );
        });
      }

      // Interactive Click on Hex Cell
      const handleCellClick = (e: any) => {
        if (!e.features || e.features.length === 0) return;
        const clickedFeature = e.features[0];
        const hexId = clickedFeature.properties?.id;
        if (hexId) {
          setSelectedCellId(hexId);
          addLog(`Sector Inspected: ${clickedFeature.properties?.name} (${hexId})`, 'info');
        }
      };

      map.on('click', 'h3-hex-extrusion', handleCellClick);
      map.on('click', 'h3-hex-fill', handleCellClick);

      map.on('mouseenter', 'h3-hex-extrusion', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'h3-hex-extrusion', () => {
        map.getCanvas().style.cursor = '';
      });

      setIsMapReady(true);
      setMapInstance(map);
    };

    map.on('load', onMapReady);
    map.on('styledata', () => {
      if (map.isStyleLoaded() && !isInitialized) {
        onMapReady();
      }
    });

    // Graceful Fallback: If vector style encounters any error or takes >3.5s, switch to ESRI Light Street Map
    map.on('error', (e: any) => {
      console.warn('MapLibre event error:', e?.error || e);
      if (!isInitialized && basemapStyleKey !== 'esri-light') {
        console.warn('Vector style error detected, applying ESRI Light fallback...');
        try {
          map.setStyle(ESRI_LIGHT_STYLE);
        } catch (err) {
          console.debug('Fallback style error:', err);
        }
      }
    });

    fallbackTimer = setTimeout(() => {
      if (!isInitialized && map) {
        console.warn('Map style load timeout, applying instant ESRI Light fallback...');
        try {
          map.setStyle(ESRI_LIGHT_STYLE);
        } catch (err) {
          console.debug('Timeout fallback error:', err);
        }
      }
    }, 3500);

    return () => {
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
      }
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      chokepointMarkersRef.current.forEach((m) => m.remove());
      map.remove();
      mapRef.current = null;
      setMapInstance(null);
      setIsMapReady(false);
    };
  }, [webGlSupported, basemapStyleKey, getStyleForMap]);

  // Dynamic 3D HTML Markers for Demonstration Chokepoints & Real-Time Driver Pulse
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    chokepointMarkersRef.current.forEach((m) => m.remove());
    chokepointMarkersRef.current = [];

    // 1. If running demo scenario, show scenario-specific chokepoint markers
    if (isPlayingScenario && currentStep?.chokepoints) {
      currentStep.chokepoints.forEach((cp) => {
        const el = document.createElement('div');
        el.className = 'stratagrid-chokepoint-marker pointer-events-none select-none flex flex-col items-center';

        const isCritical = cp.status === 'critical';
        const isMitigated = cp.status === 'mitigated';
        const isRestricted = cp.status === 'restricted';

        const ringColor = isCritical ? 'border-[#EF4444]' : isMitigated ? 'border-[#059669]' : isRestricted ? 'border-[#D97706]' : 'border-[#059669]';
        const badgeBg = isCritical ? 'bg-rose-50/95' : isMitigated ? 'bg-emerald-50/95' : isRestricted ? 'bg-amber-50/95' : 'bg-white/95';
        const textColor = isCritical ? 'text-rose-800' : isMitigated ? 'text-emerald-800' : isRestricted ? 'text-amber-800' : 'text-emerald-800';
        const borderColor = isCritical ? 'border-[#EF4444]' : isMitigated ? 'border-[#059669]' : isRestricted ? 'border-[#D97706]' : 'border-[#059669]';

        el.innerHTML = `
          <div class="relative flex items-center justify-center mb-1">
            <div class="absolute w-8 h-8 rounded-full border-2 ${ringColor} animate-ping opacity-75"></div>
            <div class="w-3.5 h-3.5 ${isCritical ? 'bg-[#EF4444]' : isMitigated ? 'bg-[#059669]' : 'bg-[#059669]'} rotate-45 shadow-md"></div>
          </div>
          <div class="${badgeBg} border-2 ${borderColor} px-2.5 py-1 text-center shadow-lg min-w-[130px] backdrop-blur-md">
            <div class="text-[9px] font-bold font-display ${textColor} uppercase tracking-[0.15em] leading-tight">${cp.label}</div>
            <div class="text-[8px] font-body text-slate-700 tracking-wide mt-0.5">${cp.sublabel}</div>
          </div>
        `;

        try {
          const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
            .setLngLat(cp.coords)
            .addTo(map);
          chokepointMarkersRef.current.push(marker);
        } catch (err) {
          console.debug('Marker add error:', err);
        }
      });
      return;
    }

    // 2. Real-Time Crowdsourced Driver Pulse Pins along the active journey
    const coopRoute = activeRoutes.find((r) => r.type === 'cooperative');
    const selfishRoute = activeRoutes.find((r) => r.type === 'selfish');

    const livePins: { coords: [number, number]; status: 'mitigated' | 'critical'; label: string; sublabel: string }[] = [];

    if (coopRoute && coopRoute.pathCoords.length > 2) {
      const midIdx = Math.floor(coopRoute.pathCoords.length * 0.45);
      livePins.push({
        coords: coopRoute.pathCoords[midIdx],
        status: 'mitigated',
        label: `🟢 ALTERNATIVE: ${coopRoute.durationMin} MIN`,
        sublabel: `${coopRoute.distanceKm} km · ${coopRoute.avgStress}/100 simulated`
      });
    }

    if (selfishRoute && selfishRoute.pathCoords.length > 2) {
      const midIdx = Math.floor(selfishRoute.pathCoords.length * 0.5);
      livePins.push({
        coords: selfishRoute.pathCoords[midIdx],
        status: 'critical',
        label: `🔴 ORIGINAL GPS: ${selfishRoute.durationMin} MIN`,
        sublabel: `${selfishRoute.distanceKm} km · ${selfishRoute.avgStress}/100 simulated`
      });
    }

    livePins.forEach((pin) => {
      const el = document.createElement('div');
      el.className = 'stratagrid-chokepoint-marker pointer-events-none select-none flex flex-col items-center';

      const isCritical = pin.status === 'critical';
      const ringColor = isCritical ? 'border-[#EF4444]' : 'border-[#059669]';
      const badgeBg = isCritical ? 'bg-rose-50/95' : 'bg-emerald-50/95';
      const textColor = isCritical ? 'text-rose-800' : 'text-emerald-800';
      const borderColor = isCritical ? 'border-[#EF4444]' : 'border-[#059669]';

      el.innerHTML = `
        <div class="relative flex items-center justify-center mb-1">
          <div class="absolute w-8 h-8 rounded-full border-2 ${ringColor} animate-ping opacity-75"></div>
          <div class="w-3.5 h-3.5 ${isCritical ? 'bg-[#EF4444]' : 'bg-[#059669]'} rotate-45 shadow-md"></div>
        </div>
        <div class="${badgeBg} border-2 ${borderColor} px-2.5 py-1 text-center shadow-lg min-w-[130px] backdrop-blur-md">
          <div class="text-[9px] font-bold font-display ${textColor} uppercase tracking-[0.15em] leading-tight">${pin.label}</div>
          <div class="text-[8px] font-body text-slate-700 tracking-wide mt-0.5">${pin.sublabel}</div>
        </div>
      `;

      try {
        const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
          .setLngLat(pin.coords)
          .addTo(map);
        chokepointMarkersRef.current.push(marker);
      } catch (err) {
        console.debug('Marker add error:', err);
      }
    });
  }, [isPlayingScenario, currentStep, isMapReady, activeRoutes]);

  // Continuous Traffic Particle Animation Engine
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady) return;

    const routeLookup: Record<string, { path: [number, number][]; segments: number[]; total: number }> = {};
    for (const r of activeRoutes) {
      const { total, segments } = precalculateRouteLengths(r.pathCoords);
      routeLookup[r.id] = { path: r.pathCoords, segments, total };
    }

    const stepId = isPlayingScenario ? currentStep?.id || 1 : 1;
    particlesRef.current = createTrafficFleet(stepId, activeRoutes);

    let isDestroyed = false;

    const animateParticles = () => {
      if (isDestroyed) return;

      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.progress = (p.progress + p.speed) % 1;
      }

      if (map && map.isStyleLoaded()) {
        const source = map.getSource('traffic-vehicles') as GeoJSONSource;
        if (source) {
          source.setData(particlesToGeoJson(particles, routeLookup));
        }
      }

      animFrameIdRef.current = requestAnimationFrame(animateParticles);
    };

    animFrameIdRef.current = requestAnimationFrame(animateParticles);

    return () => {
      isDestroyed = true;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [activeRoutes, isPlayingScenario, currentStep?.id, isMapReady]);

  // Handlers
  const handleToggleClosure = (hexId: string) => {
    setClosedCellIds((prev) => {
      const next = new Set(prev);
      if (next.has(hexId)) {
        next.delete(hexId);
        addLog(`Sector ${hexId} reopened for traffic routing.`, 'success');
      } else {
        next.add(hexId);
        addLog(`Sector ${hexId} closed for preventative maintenance diversion.`, 'alert');
      }
      return next;
    });
  };

  const handleApplyPreset = (preset: 'normal' | 'monsoon' | 'freight') => {
    switch (preset) {
      case 'normal':
        setRainfallMm(15);
        setTrafficMultiplier(100);
        setSelectedCorridor('hinjewadi_shivajinagar');
        setActiveRouteId('route-hinjewadi-selfish');
        setTimeOfDay('morning');
        addLog('Preset applied: Baseline Clear Morning.', 'info');
        break;
      case 'monsoon':
        setRainfallMm(80);
        setTrafficMultiplier(135);
        setSelectedCorridor('hinjewadi_shivajinagar');
        setActiveRouteId('route-hinjewadi-cooperative');
        setTimeOfDay('monsoon_noon');
        addLog('Preset applied: Severe Monsoon Cloudburst with cooperative rerouting.', 'warn');
        break;
      case 'freight':
        setRainfallMm(35);
        setTrafficMultiplier(125);
        setSelectedCorridor('pcmc_freight');
        setActiveRouteId('route-pcmc-cooperative');
        setTimeOfDay('evening_rush');
        addLog('Preset applied: PCMC Freight Surge with industrial bypass enforcement.', 'info');
        break;
    }
  };

  // Synchronize live Open-Meteo Pune telemetry on boot
  useEffect(() => {
    let isMounted = true;
    fetchLivePuneWeather()
      .then((data) => {
        if (!isMounted) return;
        setLiveWeather(data);
        addLog(
          `Live Pune weather synchronized: ${data.conditionDescription} (${data.temperatureC}°C, rain: ${data.rainRateMm}mm/h)`,
          'success'
        );
      })
      .catch((err) => {
        console.warn('Weather fetch error:', err);
      });
    return () => {
      isMounted = false;
    };
  }, [addLog]);

  const handleHubsChange = useCallback((originId: string, destId: string) => {
    setOriginHubId(originId);
    setDestinationHubId(destId);
    setSelectedCorridor(`${originId}_${destId}`);

    const originHub = getHubById(originId);
    const destHub = getHubById(destId);
    const originName = originHub?.name || originId;
    const destName = destHub?.name || destId;

    addLog(`Active journey corridor updated: ${originName} ➔ ${destName}`, 'info');

    // Pan camera smoothly to frame both origin and destination
    if (mapRef.current && originHub && destHub) {
      const bounds = new maplibregl.LngLatBounds();
      bounds.extend(originHub.coords);
      bounds.extend(destHub.coords);
      mapRef.current.fitBounds(bounds, { padding: 90, duration: 1400, maxZoom: 14 });
    }
  }, [addLog]);

  const handleApplyWeatherPreset = useCallback(
    (preset: 'monsoon' | 'summer' | 'rush_hour' | 'clear' | 'live') => {
      if (preset === 'live') {
        fetchLivePuneWeather().then((data) => {
          setLiveWeather(data);
          setRainfallMm(Math.max(5, data.rainRateMm));
          setTrafficMultiplier(100);
          addLog(`LIVE Open-Meteo telemetry synced: ${data.conditionDescription}`, 'success');
        });
        return;
      }

      const presetData = getPresetWeather(preset);
      setLiveWeather(presetData);
      setRainfallMm(presetData.rainRateMm);

      if (preset === 'monsoon') {
        setTrafficMultiplier(145);
        setTimeOfDay('dusk');
        addLog('Weather preset: Severe Monsoon Cloudburst with heavy traffic delays applied', 'alert');
      } else if (preset === 'summer') {
        setTrafficMultiplier(100);
        setTimeOfDay('midday');
        addLog('Weather preset: Summer Heatwave (High asphalt rutting risk)', 'info');
      } else if (preset === 'rush_hour') {
        setTrafficMultiplier(160);
        setTimeOfDay('dusk');
        addLog('Weather preset: Evening Peak Rush Hour active', 'info');
      } else {
        setTrafficMultiplier(100);
        setTimeOfDay('morning');
        addLog('Weather preset: Clear Sky baseline conditions', 'info');
      }
    },
    [addLog]
  );

  const handleApplyPlannerRoute = useCallback(
    (originId: string, destId: string, weatherPreset: 'live' | 'rush_hour' | 'monsoon' | 'clear') => {
      handleHubsChange(originId, destId);
      handleApplyWeatherPreset(weatherPreset);
    },
    [handleHubsChange, handleApplyWeatherPreset]
  );

  const handleResetSimulation = () => {
    setRainfallMm(20);
    setTrafficMultiplier(100);
    setClosedCellIds(new Set());
    setSelectedCellId(null);
    setOriginHubId('hinjewadi');
    setDestinationHubId('shivajinagar');
    setSelectedCorridor('hinjewadi_shivajinagar');
    setActiveRouteId('route-hinjewadi-cooperative');
    setTimeOfDay('morning');
    addLog('Simulation reset to baseline telemetry.', 'info');
  };

  const handleSelectRoute = (routeId: string) => {
    setActiveRouteId(routeId);
    const selected = activeRoutes.find((r) => r.id === routeId) || PUNE_ROUTES.find((r) => r.id === routeId);
    if (selected) {
      addLog(`Corridor route switched: ${selected.name}`, selected.type === 'cooperative' ? 'success' : 'warn');
      if (mapRef.current && selected.pathCoords.length > 0) {
        const bounds = new maplibregl.LngLatBounds();
        selected.pathCoords.forEach((pt) => bounds.extend(pt));
        mapRef.current.fitBounds(bounds, { padding: 100, pitch: 50, duration: 1400, maxZoom: 14.2 });
      }
    }
  };

  // Derive turn-by-turn steps for the active route (backend OSRM/ORS steps or clean client fallback)
  const activeNavSteps: NavigationStep[] = useMemo(() => {
    if (!activeRoute) return [];
    if (activeRoute.steps && activeRoute.steps.length > 0) {
      return activeRoute.steps;
    }
    const coords = activeRoute.pathCoords;
    if (coords.length < 2) return [];
    const totalMeters = Math.round(activeRoute.distanceKm * 1000);
    const totalSec = Math.round(activeRoute.durationMin * 60);
    const segCount = coords.length - 1;
    return coords.map((pt, idx) => ({
      id: `fallback-step-${idx}`,
      instruction:
        idx === 0
          ? `Depart from ${getHubById(originHubId).name}`
          : idx === coords.length - 1
          ? `Arrive at ${getHubById(destinationHubId).name}`
          : activeRoute.type === 'cooperative'
          ? `Continue along ${activeRoute.tag || 'Resilient Bypass Corridor'}`
          : `Continue along direct arterial corridor`,
      roadName: idx === 0 ? getHubById(originHubId).area : idx === coords.length - 1 ? getHubById(destinationHubId).area : activeRoute.name,
      maneuverType: idx === 0 ? 'depart' : idx === coords.length - 1 ? 'arrive' : 'continue',
      modifier: 'straight',
      distanceMeters: idx === coords.length - 1 ? 0 : Math.round(totalMeters / segCount),
      durationSec: idx === coords.length - 1 ? 0 : Math.round(totalSec / segCount),
      location: pt
    }));
  }, [activeRoute, originHubId, destinationHubId]);

  const computeBearingDeg = (from: [number, number], to: [number, number]): number => {
    const lon1 = (from[0] * Math.PI) / 180;
    const lat1 = (from[1] * Math.PI) / 180;
    const lon2 = (to[0] * Math.PI) / 180;
    const lat2 = (to[1] * Math.PI) / 180;
    const y = Math.sin(lon2 - lon1) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(lon2 - lon1);
    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  };

  const handleStartNavigation = useCallback(
    (routeId?: string) => {
      const targetId = routeId || activeRouteId;
      const targetRoute = activeRoutes.find((r) => r.id === targetId) || activeRoute;
      if (!targetRoute || targetRoute.pathCoords.length < 2) return;
      if (targetRoute.blocked || (!targetRoute.engineUsed && closedCellIds.size > 0)) {
        addLog('Route unavailable. Check closures and choose a different route.', 'warn');
        return;
      }

      if (isPlayingScenario) stopScenario();
      setActiveRouteId(targetRoute.id);
      setActiveDockTab('none');
      setSelectedCellId(null);
      setNavProgress(0);
      setNavStepIndex(0);
      setIsNavigating(true);
      setIsDriving(true);
      setIsFollowCamera(true);

      const startPt = targetRoute.pathCoords[0];
      const nextPt = targetRoute.pathCoords[Math.min(2, targetRoute.pathCoords.length - 1)];
      const bearing = computeBearingDeg(startPt, nextPt);

      if (mapRef.current) {
        mapRef.current.easeTo({
          center: startPt,
          zoom: 15.2,
          pitch: 58,
          bearing,
          duration: 1300
        });
      }

      addLog(`Turn-by-Turn Navigation started on ${targetRoute.name}.`, 'success');
    },
    [activeRouteId, activeRoutes, activeRoute, isPlayingScenario, stopScenario, addLog, closedCellIds]
  );

  const handleExitNavigation = useCallback(() => {
    setIsNavigating(false);
    setIsDriving(false);
    setNavProgress(0);
    setNavStepIndex(0);
    if (navMarkerRef.current) {
      navMarkerRef.current.remove();
      navMarkerRef.current = null;
    }
    if (mapRef.current && activeRoute && activeRoute.pathCoords.length > 1) {
      const bounds = new maplibregl.LngLatBounds();
      activeRoute.pathCoords.forEach((pt) => bounds.extend(pt));
      mapRef.current.fitBounds(bounds, { padding: 100, pitch: 50, bearing: -15, duration: 1100, maxZoom: 13.8 });
    }
    addLog('Exited Turn-by-Turn Navigation mode.', 'info');
  }, [activeRoute, addLog]);

  const handleSelectNavStep = useCallback(
    (stepIdx: number) => {
      if (!activeNavSteps[stepIdx]) return;
      const clamped = Math.max(0, Math.min(activeNavSteps.length - 1, stepIdx));
      setNavStepIndex(clamped);
      const frac = activeNavSteps.length > 1 ? clamped / (activeNavSteps.length - 1) : 0;
      setNavProgress(frac);

      const loc = activeNavSteps[clamped].location;
      const nextLoc = activeNavSteps[Math.min(activeNavSteps.length - 1, clamped + 1)].location;
      if (mapRef.current) {
        mapRef.current.easeTo({
          center: loc,
          zoom: 15.4,
          pitch: 58,
          bearing: clamped < activeNavSteps.length - 1 ? computeBearingDeg(loc, nextLoc) : mapRef.current.getBearing(),
          duration: 850
        });
      }
    },
    [activeNavSteps]
  );

  // Render Origin (A) & Destination (B) pins on the map like Google Maps
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMapReady || !activeRoute || activeRoute.pathCoords.length < 2) return;

    endpointMarkersRef.current.forEach((m) => m.remove());
    endpointMarkersRef.current = [];

    const startCoord = activeRoute.pathCoords[0];
    const endCoord = activeRoute.pathCoords[activeRoute.pathCoords.length - 1];
    const originName = getHubById(originHubId).name;
    const destName = getHubById(destinationHubId).name;

    const makePin = (letter: string, label: string, bg: string, border: string) => {
      const el = document.createElement('div');
      el.className = 'pointer-events-none select-none flex flex-col items-center';
      el.innerHTML = `
        <div class="px-2 py-0.5 mb-1 text-[9px] font-display font-bold uppercase tracking-wider bg-[#050d1a]/95 text-[#e0f4ff] border ${border} shadow-lg whitespace-nowrap">${label}</div>
        <div class="w-6 h-6 rounded-full ${bg} border-2 border-white flex items-center justify-center text-[10px] font-black text-[#050d1a] shadow-[0_0_15px_rgba(0,0,0,0.9)]">${letter}</div>
      `;
      return el;
    };

    try {
      const startMarker = new maplibregl.Marker({
        element: makePin('A', originName, 'bg-[#00e676]', 'border-[#00e676]'),
        anchor: 'bottom'
      })
        .setLngLat(startCoord)
        .addTo(map);
      const endMarker = new maplibregl.Marker({
        element: makePin('B', destName, 'bg-[#38bdf8]', 'border-[#38bdf8]'),
        anchor: 'bottom'
      })
        .setLngLat(endCoord)
        .addTo(map);
      endpointMarkersRef.current.push(startMarker, endMarker);
    } catch {}

    return () => {
      endpointMarkersRef.current.forEach((m) => m.remove());
      endpointMarkersRef.current = [];
    };
  }, [isMapReady, activeRoute, originHubId, destinationHubId]);

  // Live Google-Maps-style GPS Navigation Arrow Puck & Drive Progression
  useEffect(() => {
    const map = mapRef.current;
    if (!isNavigating || !map || !isMapReady || !activeRoute || activeRoute.pathCoords.length < 2) {
      if (navMarkerRef.current) {
        navMarkerRef.current.remove();
        navMarkerRef.current = null;
      }
      return;
    }

    if (!navMarkerRef.current) {
      const puck = document.createElement('div');
      puck.className = 'pointer-events-none select-none flex items-center justify-center';
      puck.innerHTML = `
        <div class="relative flex items-center justify-center">
          <div class="absolute w-12 h-12 rounded-full bg-[#38bdf8]/25 animate-ping"></div>
          <div class="w-9 h-9 rounded-full bg-[#0a1628] border-2 border-[#38bdf8] shadow-[0_0_20px_rgba(56,189,248,0.85)] flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5">
              <polygon points="12 2 20 21 12 17 4 21 12 2" />
            </svg>
          </div>
        </div>
      `;
      navMarkerRef.current = new maplibregl.Marker({ element: puck, anchor: 'center' })
        .setLngLat(activeRoute.pathCoords[0])
        .addTo(map);
    }

    const { total, segments } = precalculateRouteLengths(activeRoute.pathCoords);
    const pos = interpolatePosition(activeRoute.pathCoords, segments, total, navProgress);
    const aheadPos = interpolatePosition(activeRoute.pathCoords, segments, total, Math.min(1, navProgress + 0.015));
    const heading = computeBearingDeg(pos, aheadPos);

    navMarkerRef.current.setLngLat(pos);

    if (isFollowCamera && isDriving) {
      map.easeTo({
        center: pos,
        bearing: heading,
        pitch: 58,
        zoom: 15.2,
        duration: 180
      });
    }
  }, [isNavigating, isMapReady, activeRoute, navProgress, isFollowCamera, isDriving]);

  useEffect(() => {
    if (!isNavigating || !isDriving || !activeRoute || activeRoute.pathCoords.length < 2) return;

    const timer = setInterval(() => {
      setNavProgress((prev) => {
        const next = prev + 0.004;
        if (next >= 1) {
          setIsDriving(false);
          setNavStepIndex(Math.max(0, activeNavSteps.length - 1));
          addLog(`Arrived at ${getHubById(destinationHubId).name}!`, 'success');
          return 1;
        }
        if (activeNavSteps.length > 1) {
          const stepIdx = Math.min(activeNavSteps.length - 1, Math.floor(next * activeNavSteps.length));
          setNavStepIndex(stepIdx);
        }
        return next;
      });
    }, 90);

    return () => clearInterval(timer);
  }, [isNavigating, isDriving, activeRoute, activeNavSteps.length, destinationHubId, addLog]);

  // Handle Navbar "LAUNCH MAP" button event (works both from other pages and when already on map)
  useEffect(() => {
    const handleLaunchMapEvent = (e: Event) => {
      const custom = e as CustomEvent<{ openPlanner?: boolean }>;
      setIsZenMode(false);
      setSelectedCellId(null);
      if (isPlayingScenario) stopScenario();
      if (isNavigating) setIsNavigating(false);

      if (mapRef.current && activeRoute && activeRoute.pathCoords.length > 1) {
        const bounds = new maplibregl.LngLatBounds();
        activeRoute.pathCoords.forEach((pt) => bounds.extend(pt));
        mapRef.current.fitBounds(bounds, { padding: 100, pitch: 52, duration: 1100, maxZoom: 14 });
      }
      if (custom.detail?.openPlanner) {
        setIsRoutePlannerOpen(true);
      }
      addLog('3D Map launched and centered on active Pune corridor.', 'success');
    };

    window.addEventListener('stratagrid_launch_map', handleLaunchMapEvent);
    return () => window.removeEventListener('stratagrid_launch_map', handleLaunchMapEvent);
  }, [activeRoute, isPlayingScenario, isNavigating, stopScenario, addLog]);

  // Toggle dock tabs
  const handleToggleTab = (tab: DockTab) => {
    setActiveDockTab((prev) => (prev === tab ? 'none' : tab));
  };

  return (
    <div className="relative w-full h-screen bg-[#f4f7f9] overflow-hidden select-none font-body">
      {/* Primary 3D MapLibre WebGL Canvas Container or 2.5D Digital Twin Fallback */}
      {webGlSupported ? (
        <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />
      ) : (
        <DigitalTwinFallback
          cells={cells}
          activeRouteId={activeRouteId}
          onSelectCell={(c) => setSelectedCellId(c.h3Index)}
          selectedCellId={selectedCellId}
        />
      )}

      {/* Top Telemetry Status Bar (hidden during turn-by-turn navigation) */}
      {!isNavigating && (
        <StatusBar
          activeHexCount={cells.length}
          avgStress={avgStress}
          rainfallMm={rainfallMm}
          isPlayingScenario={isPlayingScenario}
          scenarioPhase={currentStep?.phase}
          onOpenTokenSettings={() => setIsTokenModalOpen(true)}
          hasToken={true}
          isZenMode={isZenMode}
          onToggleZenMode={() => setIsZenMode(!isZenMode)}
          onOpenPlanner={() => setIsRoutePlannerOpen(true)}
        />
      )}

      {/* Compact Scenario Top Pill (Visible only when playing scenario & narrative drawer is closed) */}
      {!isZenMode && isPlayingScenario && currentStep && activeDockTab !== 'scenario' && (
        <div className="absolute top-[124px] left-1/2 -translate-x-1/2 z-20 pointer-events-auto select-none animate-in fade-in duration-300">
          <div className="bg-[#0a1628]/95 backdrop-blur-md border border-[#00e676] px-4 py-2 shadow-[0_0_20px_rgba(0,230,118,0.25)] flex items-center gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
              <span className="font-display font-bold uppercase tracking-wider text-[#00e676]">
                PHASE {currentStep.phase || currentStepIndex + 1}: {currentStep.title}
              </span>
            </div>
            <div className="h-3 w-[1px] bg-[#00e676]/40" />
            <div className="flex items-center gap-1.5">
              <button
                onClick={togglePause}
                className="px-2 py-0.5 text-[10px] font-bold text-[#00e676] hover:bg-[#00e676]/10 border border-[#00e676]/40 cursor-pointer uppercase tracking-wider"
              >
                {isScenarioPaused ? 'RESUME' : 'PAUSE'}
              </button>
              <button
                onClick={() => setActiveDockTab('scenario')}
                className="px-2.5 py-0.5 text-[10px] font-bold bg-[#00e676] text-[#050d1a] cursor-pointer uppercase tracking-wider hover:bg-[#bbf7d0]"
              >
                STORY CARD ▶
              </button>
              <button
                onClick={stopScenario}
                className="px-2 py-0.5 text-[10px] font-bold text-[#bbf7d0] bg-[#991b1b] hover:bg-[#B91C1C] cursor-pointer uppercase tracking-wider"
              >
                HALT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── UNIFIED PRESENTATION SIDE DOCK (LEFT SIDE) ─── */}
      {!isZenMode && !isNavigating && (
        <div className="absolute top-[124px] left-4 bottom-6 z-30 pointer-events-none flex items-start gap-2.5">
          {/* Vertical Deco Dock Icon Rail */}
          <div className="pointer-events-auto bg-[#0a1628]/95 backdrop-blur-md border border-[#00e676] p-1.5 flex flex-col items-center gap-2.5 shadow-[0_0_25px_rgba(0,0,0,0.95)]">
            {/* 1. Simulation Kernel Controls */}
            <button
              onClick={() => handleToggleTab('control')}
              className={`p-2.5 transition-all cursor-pointer relative group ${
                activeDockTab === 'control'
                  ? 'bg-[#00e676] text-[#050d1a] shadow-[0_0_15px_rgba(0,230,118,0.5)] font-bold'
                  : 'text-[#4a7a9b] hover:text-[#00e676] hover:bg-[#00e676]/10'
              }`}
              title="Weather & Traffic Controls"
            >
              <Sliders className="w-4 h-4" />
              {(rainfallMm > 20 || trafficMultiplier !== 100) && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#00e676]" />
              )}
            </button>

            {/* 2. Route Arbitration (Pareto Comparison) */}
            <button
              onClick={() => handleToggleTab('routes')}
              className={`p-2.5 transition-all cursor-pointer relative group ${
                activeDockTab === 'routes'
                  ? 'bg-[#00e676] text-[#050d1a] shadow-[0_0_15px_rgba(0,230,118,0.5)] font-bold'
                  : 'text-[#4a7a9b] hover:text-[#00e676] hover:bg-[#00e676]/10'
              }`}
              title="Route Comparison (Normal GPS vs Smart AI)"
            >
              <Navigation className="w-4 h-4" />
              <span className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${
                activeRouteId.includes('cooperative') ? 'bg-[#00e676]' : 'bg-[#EF4444]'
              }`} />
            </button>

            {/* 3. Live Telemetry Console */}
            <button
              onClick={() => handleToggleTab('logs')}
              className={`p-2.5 transition-all cursor-pointer relative group ${
                activeDockTab === 'logs'
                  ? 'bg-[#00e676] text-[#050d1a] shadow-[0_0_15px_rgba(0,230,118,0.5)] font-bold'
                  : 'text-[#4a7a9b] hover:text-[#00e676] hover:bg-[#00e676]/10'
              }`}
              title="Live System Activity Logs"
            >
              <Terminal className="w-4 h-4" />
              <span className="absolute -bottom-1 -right-1 text-[8px] font-mono bg-[#050d1a] text-[#00e676] px-1 border border-[#00e676]/40 leading-none py-0.5">
                {logs.length > 99 ? '99+' : logs.length}
              </span>
            </button>

            {/* 4. Presentation Demo Scenario */}
            <button
              onClick={() => {
                if (!isPlayingScenario && activeDockTab !== 'scenario') {
                  startScenario();
                  setActiveDockTab('scenario');
                } else {
                  handleToggleTab('scenario');
                }
              }}
              className={`p-2.5 transition-all cursor-pointer relative group ${
                activeDockTab === 'scenario'
                  ? 'bg-[#00e676] text-[#050d1a] shadow-[0_0_15px_rgba(0,230,118,0.5)] font-bold'
                  : isPlayingScenario
                  ? 'bg-[#052e1c] text-[#00e676] border border-[#00e676] animate-pulse'
                  : 'text-[#4a7a9b] hover:text-[#00e676] hover:bg-[#00e676]/10'
              }`}
              title="Interactive Story Walkthrough"
            >
              {isPlayingScenario ? <Layers className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlayingScenario && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#00e676] animate-ping" />
              )}
            </button>

            <div className="w-5 h-[1px] bg-[#00e676]/30 my-0.5" />

            {/* 5. Basemap Selector Shortcut */}
            <button
              onClick={() => setIsTokenModalOpen(true)}
              className="p-2.5 text-[#4a7a9b] hover:text-[#00e676] hover:bg-[#00e676]/10 transition-all cursor-pointer"
              title="OpenFreeMap Tile Settings"
            >
              <Globe className="w-4 h-4" />
            </button>

            {/* 6. Quick Reset */}
            <button
              onClick={handleResetSimulation}
              className="p-2.5 text-[#4a7a9b] hover:text-[#00e676] hover:bg-[#00e676]/10 transition-all cursor-pointer"
              title="Reset All Parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* 7. Zen / Presentation Fullscreen Toggle */}
            <button
              onClick={() => setIsZenMode(true)}
              className="p-2.5 text-[#4a7a9b] hover:text-[#00e676] hover:bg-[#00e676]/10 transition-all cursor-pointer"
              title="Zen Mode: Hide UI Overlays"
            >
              <EyeOff className="w-4 h-4" />
            </button>
          </div>

          {/* Expanded Drawer on the Left Side */}
          {activeDockTab !== 'none' && (
            <div className="pointer-events-auto w-84 sm:w-92 max-h-[calc(100vh-160px)] overflow-y-auto animate-in slide-in-from-left duration-200">
              {/* Tab: Controls */}
              {activeDockTab === 'control' && (
                <ControlPanel
                  isDocked
                  onClose={() => setActiveDockTab('none')}
                  rainfallMm={rainfallMm}
                  onRainfallChange={setRainfallMm}
                  trafficMultiplier={trafficMultiplier}
                  onTrafficChange={setTrafficMultiplier}
                  gridMode={gridMode}
                  onGridModeChange={setGridMode}
                  selectedCorridor={selectedCorridor}
                  onCorridorChange={(corridor) => {
                    setSelectedCorridor(corridor);
                    if (corridor === 'hinjewadi_shivajinagar') {
                      setOriginHubId('hinjewadi');
                      setDestinationHubId('shivajinagar');
                    } else if (corridor === 'pcmc_freight') {
                      setOriginHubId('pccoe');
                      setDestinationHubId('hadapsar');
                    }
                    const firstRoute = getRoutesForCorridor(corridor)[0];
                    if (firstRoute) setActiveRouteId(firstRoute.id);
                    addLog(
                      `Corridor switched: ${
                        corridor === 'hinjewadi_shivajinagar' ? 'Hinjewadi IT Commute' : 'PCMC Heavy Freight'
                      }`,
                      'info'
                    );
                  }}
                  originHubId={originHubId}
                  destinationHubId={destinationHubId}
                  onHubsChange={handleHubsChange}
                  isGridCorridorScoped={isGridCorridorScoped}
                  onToggleGridCorridorScoped={() => {
                    setIsGridCorridorScoped((prev) => {
                      const next = !prev;
                      addLog(
                        next
                          ? 'Grid display scoped exclusively to active origin-destination corridor'
                          : 'Grid display expanded across entire Pune metropolitan area',
                        'info'
                      );
                      return next;
                    });
                  }}
                  liveWeather={liveWeather}
                  onApplyWeatherPreset={handleApplyWeatherPreset}
                  isPlayingScenario={isPlayingScenario}
                  onToggleScenario={() => {
                    if (isPlayingScenario) stopScenario();
                    else {
                      startScenario();
                      setActiveDockTab('scenario');
                    }
                  }}
                  show3DBuildings={show3DBuildings}
                  onToggle3DBuildings={() => setShow3DBuildings(!show3DBuildings)}
                  onResetSimulation={handleResetSimulation}
                  onApplyPreset={handleApplyPreset}
                />
              )}

              {/* Tab: Routes */}
              {activeDockTab === 'routes' && (
                <RouteCompare
                  isDocked
                  onClose={() => setActiveDockTab('none')}
                  routes={activeRoutes}
                  activeRouteId={activeRouteId}
                  onSelectRoute={handleSelectRoute}
                  onStartNavigation={handleStartNavigation}
                  corridorName={`${getHubById(originHubId)?.name || originHubId} ↔ ${getHubById(destinationHubId)?.name || destinationHubId}`}
                />
              )}

              {/* Tab: Telemetry Logs */}
              {activeDockTab === 'logs' && (
                <TerminalLog
                  isDocked
                  onClose={() => setActiveDockTab('none')}
                  logs={logs}
                  onClearLogs={() => setLogs([])}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── SCENARIO EXPLANATION STORY CARD (ANCHORED ON THE RIGHT SIDE SO IT NEVER INTERRUPTS THE ROUTE/GRID) ─── */}
      {!isZenMode && activeDockTab === 'scenario' && (
        <div className="absolute top-[124px] right-4 z-30 pointer-events-auto w-84 sm:w-96 max-h-[calc(100vh-160px)] overflow-y-auto animate-in slide-in-from-right duration-200">
          {isPlayingScenario && currentStep ? (
            <ScenarioOverlay
              isDocked
              onClose={() => setActiveDockTab('none')}
              currentStep={currentStep}
              currentStepIndex={currentStepIndex}
              totalSteps={totalSteps}
              isPlaying={isPlayingScenario}
              isPaused={isScenarioPaused}
              progressPct={progressPct}
              speedMultiplier={speedMultiplier}
              onTogglePause={togglePause}
              onToggleSpeed={() => setSpeedMultiplier(speedMultiplier === 1 ? 1.5 : 1)}
              onNext={nextStep}
              onPrev={prevStep}
              onStop={() => {
                stopScenario();
                setActiveDockTab('none');
              }}
              onGoToStep={goToStep}
            />
          ) : (
            <div className="bg-[#0a1628]/95 backdrop-blur-md border border-[#00e676] p-5 shadow-[0_0_25px_rgba(0,0,0,0.9)] text-[#e0f4ff] space-y-4">
              <div className="flex items-center justify-between border-b border-[#00e676]/30 pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#00e676]" />
                  <h3 className="font-display font-bold text-xs tracking-[0.2em] uppercase text-[#e0f4ff]">
                    PRESENTATION STORY WALKTHROUGH
                  </h3>
                </div>
                <button
                  onClick={() => setActiveDockTab('none')}
                  className="p-1 text-[#4a7a9b] hover:text-[#00e676] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#e0f4ff]/80 leading-relaxed font-body">
                Watch a live step-by-step presentation showing how heavy rain causes traffic jams and potholes, and how smart AI balances traffic across the city grid.
              </p>

              <button
                onClick={() => {
                  startScenario();
                }}
                className="deco-btn-solid w-full py-2.5 text-xs font-display font-bold uppercase tracking-[0.18em] cursor-pointer"
              >
                ▶ START PRESENTATION
              </button>
            </div>
          )}
        </div>
      )}

      {/* Right H3 Cell Inspector (visible on hex click) OR Smart AI Route Recommendation Card */}
      {!isZenMode && !isNavigating && activeDockTab !== 'scenario' && (
        selectedCell ? (
          <HexInspector
            cell={selectedCell}
            onClose={() => setSelectedCellId(null)}
            onToggleClosure={handleToggleClosure}
            onAskAiAboutCell={onAskAiAboutCell}
          />
        ) : (
          <RouteRecommendationCard
            commuterPreference={preference}
            setCommuterPreference={setPreference}
            originHub={getHubById(originHubId)}
            destinationHub={getHubById(destinationHubId)}
            activeRoute={activeRoute || activeRoutes[0]}
            routes={activeRoutes}
            onSelectRoute={handleSelectRoute}
            onStartNavigation={handleStartNavigation}
            onOpenPlanner={() => setIsRoutePlannerOpen(true)}
            liveWeather={liveWeather}
            rainfallMm={rainfallMm}
            trafficMultiplier={trafficMultiplier}
            isGridCorridorScoped={isGridCorridorScoped}
            onToggleGridCorridorScoped={() => {
              setIsGridCorridorScoped((prev) => {
                const next = !prev;
                addLog(
                  next
                    ? 'Grid display scoped exclusively to active origin-destination corridor'
                    : 'Grid display expanded across entire Pune metropolitan area',
                  'info'
                );
                return next;
              });
            }}
          />
        )
      )}

      {/* Google-Maps-Style Turn-by-Turn Navigation HUD */}
      {isNavigating && activeRoute && (
        <NavigationHud
          route={activeRoute}
          originHub={getHubById(originHubId)}
          destinationHub={getHubById(destinationHubId)}
          steps={activeNavSteps}
          currentStepIndex={navStepIndex}
          progress={navProgress}
          isDriving={isDriving}
          isFollowCamera={isFollowCamera}
          onToggleDriving={() => setIsDriving((prev) => !prev)}
          onToggleFollowCamera={() => setIsFollowCamera((prev) => !prev)}
          onSelectStep={handleSelectNavStep}
          onExitNavigation={handleExitNavigation}
        />
      )}

      {/* Interactive Startup / On-Demand Route Planner Modal */}
      <RoutePlannerModal
        isOpen={isRoutePlannerOpen}
        onClose={() => setIsRoutePlannerOpen(false)}
        originHubId={originHubId}
        destinationHubId={destinationHubId}
        onApplyRoute={(from, to, weather, mode) => {
          setPreference(mode);
          handleApplyPlannerRoute(from, to, weather);
        }}
        isGridCorridorScoped={isGridCorridorScoped}
        onToggleGridCorridorScoped={() => {
          setIsGridCorridorScoped((prev) => {
            const next = !prev;
            addLog(
              next
                ? 'Grid display scoped exclusively to active origin-destination corridor'
                : 'Grid display expanded across entire Pune metropolitan area',
              'info'
            );
            return next;
          });
        }}
        liveWeather={liveWeather}
      />

      {/* OpenFreeMap Tile Configuration Modal */}
      <TokenModal
        isOpen={isTokenModalOpen}
        onClose={() => setIsTokenModalOpen(false)}
        activeStyle={basemapStyleKey}
        onSelectStyle={(newStyle) => {
          setBasemapStyleKey(newStyle);
          addLog(`OpenFreeMap style applied: ${BASEMAP_STYLES[newStyle]?.name || newStyle}`, 'success');
        }}
      />
    </div>
  );
};
