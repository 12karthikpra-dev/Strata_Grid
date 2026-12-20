import { chooseRoute } from '../../utils/routePolicy';
import React, { useState, useEffect } from 'react';
import {
  Navigation,
  Clock,
  CloudRain,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Sliders,
  CheckCircle2,
  X,
  Compass,
  Eye,
  Maximize2,
  Activity,
  Layers,
  Info,
  ThumbsUp,
  Flame,
  Zap,
  Leaf,
  Truck,
  Car,
  MessageSquare,
  Radio,
  UserCheck,
  Share2
} from 'lucide-react';
import { GeoRouteOption } from '../../types';
import { PuneHub, getHubById } from '../../data/puneHubs';
import { LiveWeatherData } from '../../services/liveWeatherService';
import { DecoCorners } from '../common/DecoCorners';

export type CommuterPreference = 'comfort' | 'speed' | 'eco' | 'cargo';

interface RouteRecommendationCardProps {
  originHub: PuneHub;
  destinationHub: PuneHub;
  activeRoute: GeoRouteOption;
  routes: GeoRouteOption[];
  commuterPreference: CommuterPreference;
  setCommuterPreference: (mode: CommuterPreference) => void;
  onSelectRoute: (routeId: string) => void;
  onStartNavigation?: (routeId?: string) => void;
  onOpenPlanner: () => void;
  liveWeather?: LiveWeatherData | null;
  rainfallMm: number;
  trafficMultiplier: number;
  isGridCorridorScoped: boolean;
  onToggleGridCorridorScoped: () => void;
}

export interface RoadSegmentPhoto {
  id: string;
  name: string;
  badge: string;
  badgeColor: string;
  tag: string;
  healthPct: number;
  pavementType: string;
  roughnessIndex: string;
  hazardWarning: string;
  driverAdvice: string;
  imageUrl: string;
  description: string;
}

const COMMUTER_PULSE_FEED = [
  { user: 'IT Commuter, Hinjewadi', time: '2m ago', icon: '🚗', text: 'Wakad Bridge is totally jammed (+18 min delay), Pashan bypass is 100% clear!' },
  { user: 'Cab Driver, Baner', time: '4m ago', icon: '🚕', text: 'Cruising smoothly at 60 km/h along Pashan-Sus link road. Zero potholes.' },
  { user: 'PCCOE Student, Akurdi', time: '6m ago', icon: '🏍️', text: 'Pradhikaran spine road freshly surfaced, ride is silky smooth.' },
  { user: 'Delivery Rider, Hadapsar', time: '9m ago', icon: '🛵', text: 'Heavy water puddles under the old underpass, StrataGrid bypass saved my bike!' },
  { user: 'Logistics Fleet Driver', time: '12m ago', icon: '🚛', text: 'Heavy cargo diverted to Telco bypass, avoid Old Pune Highway bridge.' },
  { user: 'Kothrud Commuter', time: '15m ago', icon: '🚗', text: 'Chandani Chowk flyover fast and clear, saved 12 minutes.' }
];

function getRoadSegmentsForRoute(
  route: GeoRouteOption,
  originHub: PuneHub,
  destHub: PuneHub
): RoadSegmentPhoto[] {
  const isCoop = route.type === 'cooperative';
  const isHinjewadi = originHub.id === 'hinjewadi' || destHub.id === 'hinjewadi';
  const isPccoe = originHub.id === 'pccoe' || destHub.id === 'pccoe';

  if (isCoop) {
    return [
      {
        id: 'seg-coop-1',
        name: isHinjewadi
          ? 'Pashan-Baner Arterial Highway'
          : isPccoe
          ? 'Telco Spine Road & Bypass Highway'
          : `${originHub.name} Bypass Expressway`,
        badge: 'SMOOTH CONCRETE · 95% HEALTH',
        badgeColor: 'bg-[#052e1c] text-[#00e676] border-[#00e676]',
        tag: 'Reinforced Asphalt',
        healthPct: 95,
        pavementType: '6-Lane Polymer-Modified Concrete & Asphalt',
        roughnessIndex: 'IRI 1.6 (Smooth Cruise)',
        hazardWarning: 'Zero active potholes. Clear roadside storm gutters.',
        driverAdvice: 'Optimal flow at 55–65 km/h. Minimum fuel burn and low tire wear.',
        imageUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=800&q=80',
        description: 'Multi-lane reinforced pavement, freshly resurfaced with optimal water drainage and high grip.'
      },
      {
        id: 'seg-coop-2',
        name: isHinjewadi
          ? 'Senapati Bapat Elevated Flyover'
          : isPccoe
          ? 'Nigdi Pradhikaran Grade Separator'
          : `${destHub.name} Elevated Link`,
        badge: 'ELEVATED VIADUCT · FREE FLOW',
        badgeColor: 'bg-[#052e1c] text-[#00e676] border-[#00e676]',
        tag: 'Grade-Separated',
        healthPct: 91,
        pavementType: 'Post-Tensioned Concrete Flyover Deck',
        roughnessIndex: 'IRI 1.9 (Very Smooth)',
        hazardWarning: 'No ground waterlogging. Grade separation avoids traffic signals.',
        driverAdvice: 'Maintain steady 50 km/h speed without stopping.',
        imageUrl: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=800&q=80',
        description: 'Elevated bypass highway sailing above local street intersections and traffic signals.'
      }
    ];
  } else {
    return [
      {
        id: 'seg-self-1',
        name: isHinjewadi
          ? 'Wakad Bridge Bottleneck'
          : isPccoe
          ? 'Chinchwad Station Underpass'
          : `${originHub.name} Central Bottleneck`,
        badge: 'SEVERE BOTTLENECK · 34% HEALTH',
        badgeColor: 'bg-rose-950/80 text-rose-300 border-rose-600',
        tag: 'Heavy Congestion',
        healthPct: 34,
        pavementType: 'Aged Bitumen Surface with Patchwork',
        roughnessIndex: 'IRI 4.8 (High Bumpiness & Wear)',
        hazardWarning: 'Critical axle strain. 5,800+ cars funneled onto 2 narrow bridge lanes.',
        driverAdvice: 'Expect stop-and-go delays (+15-20 mins) and high clutch wear.',
        imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
        description: 'Narrow 2-lane arterial overwhelmed with traffic, causing severe stop-and-go jams.'
      },
      {
        id: 'seg-self-2',
        name: isHinjewadi
          ? 'Aundh-Parihar Chowk Fracture Zone'
          : isPccoe
          ? 'Dapodi Riverbed Flooded Subgrade'
          : `${destHub.name} Surface Cracking Sector`,
        badge: 'POTHOLE & WATERLOG HAZARD',
        badgeColor: 'bg-rose-950/80 text-rose-300 border-rose-600',
        tag: 'Pavement Failure',
        healthPct: 28,
        pavementType: 'Water-Softened Subgrade & Open Voids',
        roughnessIndex: 'IRI 5.4 (Critical Roughness)',
        hazardWarning: 'Pothole clusters (6–9 cm depth). High hydroplaning risk under rain.',
        driverAdvice: 'Slow down to 15 km/h to prevent wheel rim, tire, and suspension damage.',
        imageUrl: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=800&q=80',
        description: 'Severe alligator cracking and deep pothole clusters caused by water soaking under the asphalt.'
      }
    ];
  }
}

export const RouteRecommendationCard: React.FC<RouteRecommendationCardProps> = ({
  originHub,
  destinationHub,
  activeRoute,
  routes,
  commuterPreference,
  setCommuterPreference,
  onSelectRoute,
  onStartNavigation,
  onOpenPlanner,
  liveWeather,
  rainfallMm,
  trafficMultiplier,
  isGridCorridorScoped,
  onToggleGridCorridorScoped
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<RoadSegmentPhoto | null>(null);

  // Real-Time Crowdsource Reporting State
  const [observations, setObservations] = useState<Array<{
    route: string; condition: string; time: string; score: number; rainMm: number;
  }>>([]);
  const [userReportFeedback, setUserReportFeedback] = useState<string | null>(null);

  // Live Driver Pulse Ticker Index
  const [feedIndex, setFeedIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFeedIndex((prev) => (prev + 1) % COMMUTER_PULSE_FEED.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const smartRoute = routes.find((r) => r.type === 'cooperative') || routes[0];
  const normalRoute = routes.find((r) => r.type === 'selfish') || routes[1] || routes[0];
  const isCooperative = activeRoute.type === 'cooperative';

  const segments = getRoadSegmentsForRoute(activeRoute, originHub, destinationHub);

  const timeDelta = smartRoute.durationMin - normalRoute.durationMin;
  const stressDelta = smartRoute.avgStress - normalRoute.avgStress;
  const preferred = chooseRoute<GeoRouteOption>(routes, commuterPreference);
  const preview = !activeRoute.engineUsed || activeRoute.engineUsed === 'local-detour-kernel';

  // Compute best departure time in plain words based on current traffic and rainfall
  const getBestDepartureTime = () => {
    if (rainfallMm > 40) {
      return {
        bestWindow: 'Wait 45 mins or leave after 8:30 PM',
        detail: 'Heavy rain causes severe waterlogging at underpasses. Waiting allows pumps to clear the road.'
      };
    }
    if (trafficMultiplier >= 130) {
      return {
        bestWindow: '10:15 AM – 10:45 AM (or after 8:00 PM)',
        detail: 'Leaving between 8:30 AM and 10:00 AM adds +25 mins due to peak commuter bottlenecks.'
      };
    }
    return {
      bestWindow: 'Now (Next 25 mins is optimal)',
      detail: 'Arterial flow is currently smooth. Pavement conditions are clear with minimal stress.'
    };
  };

  const departure = getBestDepartureTime();

  // Plain-English road health assessment
  const getRoadConditionSummary = () => {
    if (rainfallMm > 40) {
      return { text: 'Waterlogged / High Pothole Risk', color: 'text-rose-400', badge: 'ALERT' };
    }
    if (rainfallMm > 10) {
      return { text: 'Wet Pavement / Subgrade Softened', color: 'text-amber-400', badge: 'CAUTION' };
    }
    return { text: 'Dry & Structurally Stable', color: 'text-[#00e676]', badge: 'OPTIMAL' };
  };

  const roadCond = getRoadConditionSummary();

  const handleReportCondition = (type: 'smooth' | 'bumps' | 'pothole' | 'water') => {
    setObservations(previous => [...previous, {
      route: activeRoute.id, condition: type, time: new Date().toISOString(),
      score: activeRoute.avgStress, rainMm: rainfallMm
    }]);
    setUserReportFeedback('Saved in this panel. Export before leaving. No alert was sent.');
    setTimeout(() => setUserReportFeedback(null), 4000);
  };

  const currentPulse = COMMUTER_PULSE_FEED[feedIndex];

  return (
    <>
      <aside
        aria-label="Route Guidance & AI Recommendations"
        className="absolute top-[124px] right-4 z-20 w-84 sm:w-96 max-h-[calc(100vh-160px)] overflow-y-auto pointer-events-auto select-none font-body transition-all duration-300"
      >
        <div className="bg-[#0a1628]/95 backdrop-blur-md border border-[#00e676] p-4 shadow-[0_0_35px_rgba(0,0,0,0.9)] text-[#e0f4ff] relative">
          <DecoCorners />

          {/* Card Header */}
          <div className="flex items-center justify-between border-b border-[#00e676]/30 pb-2.5 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#00e676]" />
              <h3 className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#00e676]">
                SMART ROUTE GUIDANCE
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={onOpenPlanner}
                className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-[#00e676]/15 text-[#00e676] border border-[#00e676]/40 hover:bg-[#00e676] hover:text-[#050d1a] transition-all cursor-pointer"
                title="Change Origin or Destination"
              >
                CHANGE ROUTE
              </button>
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 text-[#4a7a9b] hover:text-[#00e676] transition-colors cursor-pointer"
              >
                {isMinimized ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Origin & Destination Display */}
          <div className="mb-3 p-2 bg-[#050d1a] border border-[#00e676]/30">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 font-display font-bold text-[#e0f4ff] truncate">
                <span className="text-[#00e676]">{originHub.name}</span>
                <span className="text-[#4a7a9b]">➔</span>
                <span className="text-[#00e676]">{destinationHub.name}</span>
              </div>
            </div>
            <div className="text-[10px] text-[#4a7a9b] mt-0.5">
              Active Corridor: {originHub.district} to {destinationHub.district}
            </div>
          </div>

          {!isMinimized && (
            <div className="space-y-3.5">
              {/* 1. Driver Behavior & Preference Profiles (HUMAN ELEMENT) */}
              <div className="p-2.5 bg-[#050d1a] border border-[#00e676]/40 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-display font-bold uppercase tracking-wider text-[#00e676] flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-[#00e676]" />
                    DRIVER PREFERENCE & COMMUTE STYLE:
                  </span>
                  <span className="text-[8px] font-mono text-[#4a7a9b]">HUMAN ELEMENT</span>
                </div>

                <div className="grid grid-cols-4 gap-1">
                  <button
                    onClick={() => setCommuterPreference('comfort')}
                    className={`py-1.5 px-1 text-center border text-[9px] font-display font-bold transition-all cursor-pointer ${
                      commuterPreference === 'comfort'
                        ? 'bg-[#00e676] text-[#050d1a] border-[#00e676] shadow-[0_0_10px_rgba(0,230,118,0.4)]'
                        : 'bg-[#0a1628] text-[#4a7a9b] border-[#00e676]/20 hover:text-[#e0f4ff]'
                    }`}
                    title="Balance time and exposure"
                  >
                    🟢 COMFORT
                  </button>

                  <button
                    onClick={() => setCommuterPreference('speed')}
                    className={`py-1.5 px-1 text-center border text-[9px] font-display font-bold transition-all cursor-pointer ${
                      commuterPreference === 'speed'
                        ? 'bg-[#00e676] text-[#050d1a] border-[#00e676] shadow-[0_0_10px_rgba(0,230,118,0.4)]'
                        : 'bg-[#0a1628] text-[#4a7a9b] border-[#00e676]/20 hover:text-[#e0f4ff]'
                    }`}
                  >
                    ⚡ SPEED
                  </button>

                  <button
                    onClick={() => setCommuterPreference('eco')}
                    className={`py-1.5 px-1 text-center border text-[9px] font-display font-bold transition-all cursor-pointer ${
                      commuterPreference === 'eco'
                        ? 'bg-[#00e676] text-[#050d1a] border-[#00e676] shadow-[0_0_10px_rgba(0,230,118,0.4)]'
                        : 'bg-[#0a1628] text-[#4a7a9b] border-[#00e676]/20 hover:text-[#e0f4ff]'
                    }`}
                  >
                    🌿 ECO
                  </button>

                  <button
                    onClick={() => setCommuterPreference('cargo')}
                    className={`py-1.5 px-1 text-center border text-[9px] font-display font-bold transition-all cursor-pointer ${
                      commuterPreference === 'cargo'
                        ? 'bg-[#00e676] text-[#050d1a] border-[#00e676] shadow-[0_0_10px_rgba(0,230,118,0.4)]'
                        : 'bg-[#0a1628] text-[#4a7a9b] border-[#00e676]/20 hover:text-[#e0f4ff]'
                    }`}
                    title="Minimize simulated exposure"
                  >
                    🚛 CARGO
                  </button>
                </div>

                <div className="text-[10px] text-[#4a7a9b] leading-tight pt-0.5">
                  {commuterPreference === 'comfort' && 'Balance ETA and exposure. Every 5 score points count as one minute.'}
                  {commuterPreference === 'speed' && 'Prefer the shortest estimated time.'}
                  {commuterPreference === 'eco' && 'Prefer the shortest distance. Emissions are not measured.'}
                  {commuterPreference === 'cargo' && 'Prefer lower exposure. Truck access and load limits are unverified.'}
                </div>
              </div>

              {/* 2. Original vs Suggested Route Comparison */}
              <div className="p-3 bg-[#052e1c]/40 border border-[#00e676] relative space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-display font-bold uppercase tracking-widest text-[#00e676] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    ROUTE COMPARISON
                  </span>
                  <span className="text-[9px] font-mono bg-[#00e676] text-[#050d1a] font-bold px-1.5 py-0.5">
                    {timeDelta === 0 ? 'SAME ETA' : `${Math.abs(timeDelta)}m ${timeDelta < 0 ? 'FASTER' : 'SLOWER'}`}
                  </span>
                </div>

                {/* Side-by-Side Route Comparison Grid */}
                <div className="grid grid-cols-2 gap-2">
                  {/* Original Route (Normal GPS) */}
                  <button
                    type="button"
                    onClick={() => onSelectRoute(normalRoute.id)}
                    className={`p-2 text-left border transition-all cursor-pointer ${
                      !isCooperative
                        ? 'bg-rose-50 border-2 border-rose-600 shadow-sm'
                        : 'bg-white/90 border-rose-300 hover:border-rose-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-display font-bold uppercase tracking-wider text-rose-700">
                        ORIGINAL (GPS)
                      </span>
                      {!isCooperative && (
                        <span className="text-[8px] font-mono font-bold bg-rose-600 text-white px-1">ACTIVE</span>
                      )}
                    </div>
                    <div className="mt-1.5 space-y-1 text-[10px]">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Time:</span>
                        <span className="font-mono font-bold text-slate-900">{normalRoute.durationMin} min</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Dist:</span>
                        <span className="font-mono font-semibold text-slate-700">{normalRoute.distanceKm} km</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Stress:</span>
                        <span className="font-mono font-bold text-rose-700">{normalRoute.avgStress}/100</span>
                      </div>
                      <div className="text-[9px] text-rose-700 font-semibold pt-0.5 border-t border-rose-200 truncate">
                        {normalRoute.blocked ? 'Closure warning' : normalRoute.tag}
                      </div>
                    </div>
                  </button>

                  {/* Suggested Route (StrataGrid AI) */}
                  <button
                    type="button"
                    onClick={() => onSelectRoute(smartRoute.id)}
                    className={`p-2 text-left border transition-all cursor-pointer ${
                      isCooperative
                        ? 'bg-emerald-50 border-2 border-emerald-600 shadow-sm'
                        : 'bg-white/90 border-emerald-300 hover:border-emerald-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-display font-bold uppercase tracking-wider text-emerald-800">
                        ALTERNATIVE
                      </span>
                      {isCooperative && (
                        <span className="text-[8px] font-mono font-bold bg-emerald-600 text-white px-1">ACTIVE</span>
                      )}
                    </div>
                    <div className="mt-1.5 space-y-1 text-[10px]">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Time:</span>
                        <span className="font-mono font-bold text-emerald-800">{smartRoute.durationMin} min</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Dist:</span>
                        <span className="font-mono font-semibold text-slate-700">{smartRoute.distanceKm} km</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Stress:</span>
                        <span className="font-mono font-bold text-emerald-700">{smartRoute.avgStress}/100</span>
                      </div>
                      <div className="text-[9px] text-emerald-700 font-semibold pt-0.5 border-t border-emerald-200 truncate">
                        {smartRoute.blocked ? 'Closure warning' : stressDelta === 0 ? 'Same score' :
                        `${Math.abs(stressDelta)} points ${stressDelta < 0 ? 'lower' : 'higher'}`}
                      </div>
                    </div>
                  </button>
                </div>

                <div className="space-y-1 text-[11px] text-slate-800 bg-slate-50 p-2" aria-live="polite">
                  <strong>{preview ? 'Demo geometry · schematic paths' : activeRoute.engineUsed}</strong>
                  <p>Simulated exposure score · lower is better</p>
                  {activeRoute.engineUsed && (
                    <details>
                      <summary className="cursor-pointer font-bold">Why this score?</summary>
                      <p>2 points per km plus one tenth of each crossed zone’s stress. Capped at 100. A closure blocks the route.</p>
                      <p>Original crosses {normalRoute.zoneCount} flagged zones. Alternative crosses {smartRoute.zoneCount}.</p>
                      <p>This is a prototype estimate, not a road inspection.</p>
                    </details>
                  )}
                  {activeRoute.blocked ? <b role="alert">Closure warning. Navigation unavailable.</b> :
                    preferred && activeRoute.engineUsed && <b>Model preference · {preferred.type === 'selfish' ? 'Original' : 'Alternative'}</b>}
                </div>

                {smartRoute.avoidedJunctions && smartRoute.avoidedJunctions.length > 0 && (
                  <div className="text-[10px] font-mono text-emerald-800 bg-emerald-100/80 border border-emerald-400 px-2 py-1">
                    Detour avoids: {smartRoute.avoidedJunctions.join(', ')}
                  </div>
                )}

                {onStartNavigation && !activeRoute.blocked && (
                  <button
                    onClick={() => onStartNavigation(activeRoute.id)}
                    className="w-full py-2.5 bg-[#00e676] hover:bg-[#bbf7d0] text-[#050d1a] font-display font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,230,118,0.4)] transition-all cursor-pointer"
                  >
                    <Navigation className="w-4 h-4 fill-[#050d1a]" />
                    <span>{preview ? 'PREVIEW SIMULATION' : 'START NAVIGATION'}</span>
                  </button>
                )}
              </div>

              {/* 3. Live Driver Sentiment & Pune Commuter Pulse ("DRIVER PULSE") */}
              <div className="p-2.5 bg-[#050d1a] border border-[#00e676]/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-display font-bold uppercase tracking-wider text-[#00e676] flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-[#00e676] animate-pulse" />
                    SAMPLE DRIVER COMMENTS
                  </span>
                  <span className="text-[8px] font-mono text-[#00e676] bg-[#00e676]/10 px-1 py-0.5 border border-[#00e676]/30">
                    {observations.length} LOCAL NOTES
                  </span>
                </div>

                {/* Animated Commuter Ticker */}
                <div className="p-2 bg-[#0a1628] border border-[#00e676]/20 transition-all duration-300">
                  <div className="flex items-center justify-between text-[9px] text-[#4a7a9b] mb-0.5">
                    <span className="font-semibold text-[#00e676] flex items-center gap-1">
                      <span>{currentPulse.icon}</span>
                      <span>{currentPulse.user}</span>
                    </span>
                    <span>{currentPulse.time}</span>
                  </div>
                  <p className="text-[11px] text-[#e0f4ff] font-body leading-snug">
                    "{currentPulse.text}"
                  </p>
                </div>

                {/* Instant 1-Click Citizen Road Reporting */}
                <div className="pt-1">
                  <div className="text-[9px] text-[#4a7a9b] uppercase font-bold tracking-wider mb-1.5 flex items-center justify-between">
                    <span>LOG ROAD CONDITION:</span>
                    <span className="text-[8px] text-[#00e676]">SESSION ONLY</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    <button
                      onClick={() => handleReportCondition('smooth')}
                      className="p-1.5 bg-[#0a1628] hover:bg-[#00e676]/20 border border-[#00e676]/30 text-center text-[9px] text-[#e0f4ff] hover:text-[#00e676] transition-all cursor-pointer truncate"
                      title="Report smooth pavement"
                    >
                      👍 Smooth
                    </button>
                    <button
                      onClick={() => handleReportCondition('bumps')}
                      className="p-1.5 bg-[#0a1628] hover:bg-amber-500/20 border border-amber-500/30 text-center text-[9px] text-[#e0f4ff] hover:text-amber-300 transition-all cursor-pointer truncate"
                      title="Report road bumps or cracks"
                    >
                      ⚠️ Bumps
                    </button>
                    <button
                      onClick={() => handleReportCondition('pothole')}
                      className="p-1.5 bg-[#0a1628] hover:bg-rose-500/20 border border-rose-500/30 text-center text-[9px] text-[#e0f4ff] hover:text-rose-300 transition-all cursor-pointer truncate"
                      title="Report dangerous pothole"
                    >
                      🕳️ Pothole
                    </button>
                    <button
                      onClick={() => handleReportCondition('water')}
                      className="p-1.5 bg-[#0a1628] hover:bg-cyan-500/20 border border-cyan-500/30 text-center text-[9px] text-[#e0f4ff] hover:text-cyan-300 transition-all cursor-pointer truncate"
                      title="Report waterlogged underpass"
                    >
                      🌊 Water
                    </button>
                  </div>

                  {observations.length > 0 && (
                    <a className="block mt-2 underline text-xs text-emerald-300"
                      download="stratagrid-observations.json"
                      href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(observations, null, 2))}>
                      Export {observations.length} observations
                    </a>
                  )}
                  {userReportFeedback && (
                    <div className="mt-2 p-1.5 bg-[#052e1c] border border-[#00e676] text-[10px] text-[#00e676] flex items-center gap-1.5 animate-in fade-in duration-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00e676] shrink-0" />
                      <span>{userReportFeedback}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* 4. Best Departure Time & Weather */}
              <div className="p-3 bg-[#050d1a] border border-[#00e676]/30">
                <div className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-wider text-[#00e676] mb-1">
                  <Clock className="w-3.5 h-3.5 text-[#00e676]" />
                  BEST DEPARTURE TIME
                </div>
                <div className="text-xs font-bold text-[#e0f4ff] mb-0.5">
                  {departure.bestWindow}
                </div>
                <p className="text-[11px] text-[#4a7a9b] leading-relaxed">
                  {departure.detail}
                </p>
                <div className="flex items-center justify-between text-[10px] text-[#4a7a9b] pt-2 mt-2 border-t border-[#00e676]/20">
                  <span className="flex items-center gap-1">
                    <CloudRain className="w-3 h-3 text-[#00e676]" />
                    {liveWeather?.conditionDescription || 'Clear Sky / Dry Asphalt'}
                  </span>
                  <span className="font-mono text-[#00e676] font-bold">
                    {liveWeather?.temperatureC ?? 28}°C · {rainfallMm} mm/h
                  </span>
                </div>
              </div>

              {/* 5. Active Route Selector (Selfish vs Smart AI) */}
              <div className="pt-1">
                <div className="text-[9px] text-[#4a7a9b] uppercase font-bold tracking-wider mb-1.5">
                  COMPARE ROUTE ON 3D MAP:
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onSelectRoute(smartRoute.id)}
                    className={`p-2 text-left border text-xs transition-all cursor-pointer ${
                      isCooperative
                        ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676] font-bold'
                        : 'border-[#00e676]/30 bg-[#050d1a] text-[#4a7a9b] hover:text-[#e0f4ff]'
                    }`}
                  >
                    <div className="font-display font-bold truncate">SMART AI ROUTE</div>
                    <div className="text-[10px] opacity-80">{smartRoute.durationMin} mins · 96% Rated</div>
                  </button>

                  <button
                    onClick={() => onSelectRoute(normalRoute.id)}
                    className={`p-2 text-left border text-xs transition-all cursor-pointer ${
                      !isCooperative
                        ? 'border-rose-500 bg-rose-950/40 text-rose-300 font-bold'
                        : 'border-[#00e676]/30 bg-[#050d1a] text-[#4a7a9b] hover:text-[#e0f4ff]'
                    }`}
                  >
                    <div className="font-display font-bold truncate">NORMAL GPS</div>
                    <div className="text-[10px] opacity-80">{normalRoute.durationMin} mins · Jams & Potholes</div>
                  </button>
                </div>
              </div>

              {/* 6. LIVE ROUTE CONDITIONS & ROAD PHOTOS ("This is the route you are going to face") */}
              <div className="p-3 bg-[#050d1a] border border-[#00e676]/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-display font-bold uppercase tracking-wider text-[#00e676] flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-[#00e676]" />
                    ROAD CONDITIONS & PHOTO PREVIEW
                  </span>
                  <span className="text-[9px] font-mono text-[#4a7a9b]">
                    {isCooperative ? 'ALTERNATIVE' : 'ORIGINAL'}
                  </span>
                </div>

                {/* Segment Condition Header */}
                <div className={`p-2 border text-xs ${
                  isCooperative ? 'bg-[#052e1c]/50 border-[#00e676]/50' : 'bg-rose-950/40 border-rose-600/50'
                }`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-display font-bold text-[#e0f4ff]">
                      {'Illustrative road conditions'}
                    </span>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 border ${
                      isCooperative ? 'text-[#00e676] border-[#00e676] bg-[#050d1a]' : 'text-rose-300 border-rose-500 bg-black/60'
                    }`}>
                      {'SIMULATION'}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#e0f4ff]/80 leading-relaxed">
                    Sample imagery only. Actual conditions may differ.
                  </p>
                </div>

                {/* Photo Cards Grid ("This is the route you will face") */}
                <div>
                  <div className="text-[9px] text-[#4a7a9b] uppercase font-bold tracking-wider mb-1.5 flex items-center justify-between">
                    <span>ROUTE PHOTOS (CLICK TO ENLARGE):</span>
                    <span className="text-[8px] text-[#00e676]">ILLUSTRATIVE IMAGES</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {segments.map((seg) => (
                      <div
                        key={seg.id}
                        onClick={() => setSelectedPhoto(seg)}
                        className="group relative cursor-pointer border border-[#00e676]/30 hover:border-[#00e676] bg-[#0a1628] overflow-hidden transition-all duration-200"
                        title="Click to view detailed road condition and photo"
                      >
                        <div className="relative h-20 sm:h-22 overflow-hidden bg-black">
                          <img
                            src={seg.imageUrl}
                            alt={seg.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1628] via-transparent to-transparent opacity-85" />
                          <span className={`absolute top-1 left-1 text-[8px] font-mono font-bold px-1 py-0.2 border ${seg.badgeColor}`}>
                            {seg.tag}
                          </span>
                          <span className="absolute bottom-1 right-1 text-[8px] bg-black/85 text-[#e0f4ff] px-1 py-0.5 border border-[#00e676]/40 flex items-center gap-0.5">
                            <Maximize2 className="w-2.5 h-2.5 text-[#00e676]" />
                            PHOTO
                          </span>
                        </div>
                        <div className="p-1.5">
                          <div className="text-[10px] font-display font-bold text-[#e0f4ff] truncate group-hover:text-[#00e676]">
                            {seg.name}
                          </div>
                          <div className="text-[8px] text-[#4a7a9b] truncate mt-0.5">
                            {seg.roughnessIndex}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 7. Corridor Scoping Toggle */}
              <div className="pt-1 flex items-center justify-between text-[10px] border-t border-[#00e676]/20 pt-2">
                <span className="text-[#4a7a9b] flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-[#00e676]" />
                  Corridor Grid Scoping:
                </span>
                <button
                  onClick={onToggleGridCorridorScoped}
                  className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider border cursor-pointer transition-all ${
                    isGridCorridorScoped
                      ? 'bg-[#00e676] text-[#050d1a] border-[#00e676]'
                      : 'bg-transparent text-[#4a7a9b] border-[#4a7a9b]'
                  }`}
                >
                  {isGridCorridorScoped ? 'ROUTE ONLY' : 'FULL CITY'}
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Enlarged Road Segment Photo Inspection Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#0a1628] border-2 border-[#00e676] max-w-lg w-full p-4 sm:p-5 shadow-[0_0_50px_rgba(0,230,118,0.25)] relative text-[#e0f4ff] font-body space-y-4">
            <DecoCorners />

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#00e676]/30 pb-2.5">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#00e676]" />
                <div>
                  <h3 className="font-display font-bold text-xs uppercase tracking-wider text-[#00e676]">
                    ROUTE CONDITION & PHOTO INSPECTION
                  </h3>
                  <div className="text-[10px] text-[#4a7a9b]">
                    {selectedPhoto.name}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedPhoto(null)}
                className="p-1 text-[#4a7a9b] hover:text-[#00e676] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Photo View */}
            <div className="relative h-56 sm:h-64 overflow-hidden border border-[#00e676]/40 bg-black">
              <img
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 flex gap-1.5">
                <span className={`text-[9px] font-mono font-bold px-2 py-0.5 border ${selectedPhoto.badgeColor}`}>
                  {selectedPhoto.badge}
                </span>
              </div>
            </div>

            {/* Segment Detailed Breakdown */}
            <div className="space-y-2 text-xs">
              <p className="text-xs text-[#e0f4ff]/90 leading-relaxed font-body">
                {selectedPhoto.description}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#00e676]/20">
                <div className="p-2 bg-[#050d1a] border border-[#00e676]/20">
                  <div className="text-[9px] text-[#4a7a9b] uppercase font-bold">PAVEMENT TYPE</div>
                  <div className="font-semibold text-[#e0f4ff] text-[11px] mt-0.5">
                    {selectedPhoto.pavementType}
                  </div>
                </div>
                <div className="p-2 bg-[#050d1a] border border-[#00e676]/20">
                  <div className="text-[9px] text-[#4a7a9b] uppercase font-bold">SURFACE ROUGHNESS</div>
                  <div className="font-semibold text-[#00e676] text-[11px] mt-0.5">
                    {selectedPhoto.roughnessIndex}
                  </div>
                </div>
              </div>

              {/* Hazard & Advice */}
              <div className="p-2.5 bg-[#050d1a] border border-[#00e676]/30 space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-400 uppercase">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  ACTIVE ROAD CONDITIONS:
                </div>
                <div className="text-[11px] text-[#e0f4ff]/80">
                  {selectedPhoto.hazardWarning}
                </div>
                <div className="text-[11px] text-[#00e676] pt-1">
                  <strong>Driver Advice:</strong> {selectedPhoto.driverAdvice}
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedPhoto(null)}
              className="deco-btn-solid w-full py-2 text-xs font-display font-bold uppercase tracking-wider cursor-pointer"
            >
              CLOSE INSPECTION
            </button>
          </div>
        </div>
      )}
    </>
  );
};
