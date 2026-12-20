import type { Preference } from '../../utils/routePolicy';
import React, { useState } from 'react';
import {
  MapPin,
  Navigation,
  Clock,
  CloudRain,
  ArrowRight,
  Sparkles,
  X,
  Compass,
  Zap,
  Activity,
  UserCheck
} from 'lucide-react';
import { PUNE_HUBS, PuneHub } from '../../data/puneHubs';
import { LiveWeatherData } from '../../services/liveWeatherService';
import { DecoCorners } from '../common/DecoCorners';

interface RoutePlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  originHubId: string;
  destinationHubId: string;
  onApplyRoute: (originId: string, destId: string, weatherPreset: 'live' | 'rush_hour' | 'monsoon' | 'clear', preference: Preference) => void;
  isGridCorridorScoped: boolean;
  onToggleGridCorridorScoped: () => void;
  liveWeather?: LiveWeatherData | null;
}

const POPULAR_QUICK_ROUTES = [
  { from: 'hinjewadi', to: 'shivajinagar', label: 'Hinjewadi ➔ Shivajinagar', desc: 'IT Commute Corridor' },
  { from: 'pccoe', to: 'hadapsar', label: 'PCCOE ➔ Hadapsar', desc: 'Industrial & Cybercity' },
  { from: 'kothrud', to: 'vimannagar', label: 'Kothrud ➔ Viman Airport', desc: 'Cross-Town Highway' },
  { from: 'baner', to: 'kharadi', label: 'Baner ➔ Kharadi EON', desc: 'Tech Ring Corridor' }
];

export const RoutePlannerModal: React.FC<RoutePlannerModalProps> = ({
  isOpen,
  onClose,
  originHubId,
  destinationHubId,
  onApplyRoute,
  isGridCorridorScoped,
  onToggleGridCorridorScoped,
  liveWeather
}) => {
  const [selectedOrigin, setSelectedOrigin] = useState(originHubId);
  const [selectedDest, setSelectedDest] = useState(destinationHubId);
  const [selectedWeatherPreset, setSelectedWeatherPreset] = useState<'live' | 'rush_hour' | 'monsoon' | 'clear'>('live');
  const [selectedCommuterPreference, setSelectedCommuterPreference] = useState<'comfort' | 'speed' | 'eco' | 'cargo'>('comfort');

  if (!isOpen) return null;

  const handleApply = () => {
    if (selectedOrigin === selectedDest) return;
    onApplyRoute(selectedOrigin, selectedDest, selectedWeatherPreset, selectedCommuterPreference);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0a1628] border-2 border-[#00e676] max-w-xl w-full p-5 sm:p-6 shadow-[0_0_50px_rgba(0,230,118,0.25)] relative text-[#e0f4ff] font-body">
        <DecoCorners />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#00e676]/30 pb-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-3 h-3 bg-[#00e676] rotate-45 shadow-[0_0_12px_#00e676]" />
            <div>
              <h2 className="font-display font-bold text-sm sm:text-base tracking-[0.18em] uppercase text-[#00e676]">
                PLAN YOUR JOURNEY ACROSS PUNE
              </h2>
              <p className="text-[11px] text-[#4a7a9b] tracking-wide mt-0.5">
                AI analyzes live road wear, weather, and traffic to find the smoothest route.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#4a7a9b] hover:text-[#00e676] transition-colors cursor-pointer border border-transparent hover:border-[#00e676]/40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Popular Route Chips */}
        <div className="mb-4">
          <label className="text-[10px] uppercase font-bold tracking-widest text-[#4a7a9b] block mb-1.5">
            POPULAR COMMUTE CORRIDORS
          </label>
          <div className="grid grid-cols-2 gap-2">
            {POPULAR_QUICK_ROUTES.map((r) => {
              const isActive = selectedOrigin === r.from && selectedDest === r.to;
              return (
                <button
                  key={`${r.from}-${r.to}`}
                  onClick={() => {
                    setSelectedOrigin(r.from);
                    setSelectedDest(r.to);
                  }}
                  className={`text-left p-2 border transition-all cursor-pointer text-xs ${
                    isActive
                      ? 'border-[#00e676] bg-[#00e676]/15 text-[#00e676] font-semibold'
                      : 'border-[#00e676]/25 bg-[#050d1a] hover:border-[#00e676]/60 text-[#e0f4ff]/90'
                  }`}
                >
                  <div className="font-display font-bold tracking-wide truncate">{r.label}</div>
                  <div className="text-[10px] text-[#4a7a9b] truncate">{r.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Origin & Destination Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {/* Origin */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-[11px] font-display font-bold uppercase tracking-wider text-[#00e676]">
              <MapPin className="w-3.5 h-3.5 text-[#00e676]" />
              START LOCATION (ORIGIN)
            </label>
            <select
              value={selectedOrigin}
              onChange={(e) => setSelectedOrigin(e.target.value)}
              className="w-full bg-[#050d1a] border border-[#00e676]/50 p-2.5 text-xs text-[#e0f4ff] font-body focus:outline-none focus:border-[#00e676] focus:ring-1 focus:ring-[#00e676]"
            >
              {PUNE_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id} disabled={hub.id === selectedDest} className="bg-[#050d1a] text-[#e0f4ff]">
                  {hub.name} ({hub.district})
                </option>
              ))}
            </select>
          </div>

          {/* Destination */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-[11px] font-display font-bold uppercase tracking-wider text-[#00e676]">
              <Navigation className="w-3.5 h-3.5 text-[#00e676]" />
              DESTINATION
            </label>
            <select
              value={selectedDest}
              onChange={(e) => setSelectedDest(e.target.value)}
              className="w-full bg-[#050d1a] border border-[#00e676]/50 p-2.5 text-xs text-[#e0f4ff] font-body focus:outline-none focus:border-[#00e676] focus:ring-1 focus:ring-[#00e676]"
            >
              {PUNE_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id} disabled={hub.id === selectedOrigin} className="bg-[#050d1a] text-[#e0f4ff]">
                  {hub.name} ({hub.district})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Commuter Preference & Driving Style (Human Element) */}
        <div className="mb-4 space-y-1.5">
          <label className="flex items-center justify-between text-[11px] font-display font-bold uppercase tracking-wider text-[#00e676]">
            <span className="flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#00e676]" />
              DRIVER PREFERENCE & COMMUTE STYLE
            </span>
            <span className="text-[9px] font-mono text-[#4a7a9b]">HUMAN ELEMENT</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => setSelectedCommuterPreference('comfort')}
              className={`p-2 border text-center transition-all cursor-pointer ${
                selectedCommuterPreference === 'comfort'
                  ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676] font-bold'
                  : 'border-[#00e676]/25 bg-[#050d1a] text-[#4a7a9b] hover:text-[#e0f4ff]'
              }`}
            >
              <div className="text-[11px] font-display">🟢 COMFORT</div>
              <div className="text-[9px]">Balanced</div>
            </button>
            <button
              onClick={() => setSelectedCommuterPreference('speed')}
              className={`p-2 border text-center transition-all cursor-pointer ${
                selectedCommuterPreference === 'speed'
                  ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676] font-bold'
                  : 'border-[#00e676]/25 bg-[#050d1a] text-[#4a7a9b] hover:text-[#e0f4ff]'
              }`}
            >
              <div className="text-[11px] font-display">⚡ SPEED</div>
              <div className="text-[9px]">Lower ETA</div>
            </button>
            <button
              onClick={() => setSelectedCommuterPreference('eco')}
              className={`p-2 border text-center transition-all cursor-pointer ${
                selectedCommuterPreference === 'eco'
                  ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676] font-bold'
                  : 'border-[#00e676]/25 bg-[#050d1a] text-[#4a7a9b] hover:text-[#e0f4ff]'
              }`}
            >
              <div className="text-[11px] font-display">🌿 ECO</div>
              <div className="text-[9px]">Shorter path</div>
            </button>
            <button
              onClick={() => setSelectedCommuterPreference('cargo')}
              className={`p-2 border text-center transition-all cursor-pointer ${
                selectedCommuterPreference === 'cargo'
                  ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676] font-bold'
                  : 'border-[#00e676]/25 bg-[#050d1a] text-[#4a7a9b] hover:text-[#e0f4ff]'
              }`}
            >
              <div className="text-[11px] font-display">🚛 CARGO</div>
              <div className="text-[9px]">Lower exposure</div>
            </button>
          </div>
        </div>

        {/* Departure Time & Weather Condition */}
        <div className="mb-4 space-y-1.5">
          <label className="flex items-center gap-1.5 text-[11px] font-display font-bold uppercase tracking-wider text-[#00e676]">
            <Clock className="w-3.5 h-3.5 text-[#00e676]" />
            DEPARTURE TIME & WEATHER INTELLIGENCE
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => setSelectedWeatherPreset('live')}
              className={`p-2 border text-center transition-all cursor-pointer ${
                selectedWeatherPreset === 'live'
                  ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676] font-bold'
                  : 'border-[#00e676]/25 bg-[#050d1a] text-[#4a7a9b] hover:text-[#e0f4ff]'
              }`}
            >
              <div className="text-[11px] font-display">NOW (LIVE)</div>
              <div className="text-[9px] truncate">
                {liveWeather ? `${liveWeather.temperatureC}°C, ${liveWeather.rainRateMm}mm/h` : 'Open-Meteo'}
              </div>
            </button>

            <button
              onClick={() => setSelectedWeatherPreset('rush_hour')}
              className={`p-2 border text-center transition-all cursor-pointer ${
                selectedWeatherPreset === 'rush_hour'
                  ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676] font-bold'
                  : 'border-[#00e676]/25 bg-[#050d1a] text-[#4a7a9b] hover:text-[#e0f4ff]'
              }`}
            >
              <div className="text-[11px] font-display">PEAK RUSH</div>
              <div className="text-[9px]">Heavy Traffic</div>
            </button>

            <button
              onClick={() => setSelectedWeatherPreset('monsoon')}
              className={`p-2 border text-center transition-all cursor-pointer ${
                selectedWeatherPreset === 'monsoon'
                  ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676] font-bold'
                  : 'border-[#00e676]/25 bg-[#050d1a] text-[#4a7a9b] hover:text-[#e0f4ff]'
              }`}
            >
              <div className="text-[11px] font-display">MONSOON</div>
              <div className="text-[9px]">Heavy Rain</div>
            </button>

            <button
              onClick={() => setSelectedWeatherPreset('clear')}
              className={`p-2 border text-center transition-all cursor-pointer ${
                selectedWeatherPreset === 'clear'
                  ? 'border-[#00e676] bg-[#00e676]/20 text-[#00e676] font-bold'
                  : 'border-[#00e676]/25 bg-[#050d1a] text-[#4a7a9b] hover:text-[#e0f4ff]'
              }`}
            >
              <div className="text-[11px] font-display">CLEAR</div>
              <div className="text-[9px]">Off-Peak Flow</div>
            </button>
          </div>
        </div>

        {/* Corridor Scoping Option (Requested by user) */}
        <div className="mb-5 p-2.5 bg-[#050d1a] border border-[#00e676]/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#00e676]" />
            <div>
              <div className="text-xs font-semibold text-[#e0f4ff]">
                Limit 3D Grid to Active Journey Only
              </div>
              <div className="text-[10px] text-[#4a7a9b]">
                Renders hexagons only in the region from start to finish
              </div>
            </div>
          </div>
          <button
            onClick={onToggleGridCorridorScoped}
            className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider border cursor-pointer transition-all ${
              isGridCorridorScoped
                ? 'bg-[#00e676] text-[#050d1a] border-[#00e676]'
                : 'bg-transparent text-[#4a7a9b] border-[#4a7a9b]'
            }`}
          >
            {isGridCorridorScoped ? 'CORRIDOR ONLY' : 'FULL CITY'}
          </button>
        </div>

        {/* Action Button */}
        <div className="flex gap-2">
          <button
            onClick={handleApply}
            className="flex-1 deco-btn-solid py-2.5 text-xs font-display font-bold uppercase tracking-[0.18em] cursor-pointer flex items-center justify-center gap-2"
          >
            <span>CALCULATE ROUTE & ACTIVATE 3D GRID</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
