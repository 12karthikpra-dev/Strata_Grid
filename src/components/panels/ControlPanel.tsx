import React, { useState } from 'react';
import {
  Sliders,
  Play,
  Square,
  CloudRain,
  Car,
  Truck,
  Building2,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Navigation,
  X,
  Radio,
  Sun,
  Flame,
  Zap,
  Check,
  MapPin,
  Filter
} from 'lucide-react';
import { GridMode } from '../../types';
import { DecoCorners } from '../common/DecoCorners';
import { PUNE_HUBS } from '../../data/puneHubs';
import { LiveWeatherData } from '../../services/liveWeatherService';

interface ControlPanelProps {
  rainfallMm: number;
  onRainfallChange: (val: number) => void;
  trafficMultiplier: number;
  onTrafficChange: (val: number) => void;
  gridMode: GridMode;
  onGridModeChange: (mode: GridMode) => void;
  selectedCorridor: string;
  onCorridorChange: (corridor: string) => void;
  originHubId?: string;
  destinationHubId?: string;
  onHubsChange?: (originId: string, destId: string) => void;
  isPlayingScenario: boolean;
  onToggleScenario: () => void;
  show3DBuildings: boolean;
  onToggle3DBuildings: () => void;
  onResetSimulation: () => void;
  onApplyPreset: (preset: 'normal' | 'monsoon' | 'freight') => void;
  isGridCorridorScoped?: boolean;
  onToggleGridCorridorScoped?: () => void;
  liveWeather?: LiveWeatherData | null;
  onApplyWeatherPreset?: (preset: 'monsoon' | 'summer' | 'rush_hour' | 'clear' | 'live') => void;
  isDocked?: boolean;
  onClose?: () => void;
}

const POPULAR_CORRIDORS = [
  { id: 'hinjewadi_shivajinagar', from: 'hinjewadi', to: 'shivajinagar', label: 'Hinjewadi ↔ Shivajinagar', desc: 'IT Commute Corridor' },
  { id: 'pccoe_hadapsar', from: 'pccoe', to: 'hadapsar', label: 'PCCOE ↔ Hadapsar', desc: 'Freight & Cybercity' },
  { id: 'kothrud_vimannagar', from: 'kothrud', to: 'vimannagar', label: 'Kothrud ↔ Airport', desc: 'Cross-Town Route' },
  { id: 'baner_kharadi', from: 'baner', to: 'kharadi', label: 'Baner ↔ Kharadi EON', desc: 'Tech Ring Corridor' }
];

export const ControlPanel: React.FC<ControlPanelProps> = ({
  rainfallMm,
  onRainfallChange,
  trafficMultiplier,
  onTrafficChange,
  gridMode,
  onGridModeChange,
  selectedCorridor,
  onCorridorChange,
  originHubId = 'hinjewadi',
  destinationHubId = 'shivajinagar',
  onHubsChange,
  isPlayingScenario,
  onToggleScenario,
  show3DBuildings,
  onToggle3DBuildings,
  onResetSimulation,
  onApplyPreset,
  isGridCorridorScoped = true,
  onToggleGridCorridorScoped,
  liveWeather,
  onApplyWeatherPreset,
  isDocked = false,
  onClose
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'routes' | 'weather' | 'controls'>('routes');

  const wrapperClass = isDocked
    ? 'w-full pointer-events-auto select-none font-body'
    : `absolute top-[128px] left-4 z-20 transition-all duration-300 pointer-events-auto select-none font-body ${
        isCollapsed ? 'w-12' : 'w-84 md:w-92'
      }`;

  const handleOriginChange = (newOrigin: string) => {
    if (newOrigin === destinationHubId) return;
    if (onHubsChange) {
      onHubsChange(newOrigin, destinationHubId);
    } else {
      onCorridorChange(`${newOrigin}_${destinationHubId}`);
    }
  };

  const handleDestinationChange = (newDest: string) => {
    if (newDest === originHubId) return;
    if (onHubsChange) {
      onHubsChange(originHubId, newDest);
    } else {
      onCorridorChange(`${originHubId}_${newDest}`);
    }
  };

  return (
    <div className={wrapperClass}>
      <div className="bg-[#0a1628]/95 backdrop-blur-md border border-[#00e676] p-4 sm:p-5 shadow-[0_0_25px_rgba(0,0,0,0.9)] text-[#e0f4ff] relative space-y-4">
        <DecoCorners />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#00e676]/30 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#00e676]" />
            <h2 className="font-display font-bold text-xs tracking-[0.2em] text-[#e0f4ff]">
              SIMULATION KERNEL
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onResetSimulation}
              className="text-[10px] text-[#4a7a9b] hover:text-[#00e676] flex items-center gap-1 uppercase tracking-[0.15em] transition-colors cursor-pointer"
              title="Reset Parameters"
            >
              <RotateCcw className="w-3 h-3" />
              RESET
            </button>
            {isDocked && onClose && (
              <button
                onClick={onClose}
                className="p-1 text-[#4a7a9b] hover:text-[#00e676] transition-colors cursor-pointer"
                title="Minimize panel"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-Tabs: Routes / Weather / Controls */}
        <div className="grid grid-cols-3 gap-1 bg-[#050d1a] p-1 border border-[#00e676]/40 text-[10px] uppercase font-bold tracking-wider">
          <button
            onClick={() => setActiveSubTab('routes')}
            className={`py-1.5 flex items-center justify-center gap-1 transition-all cursor-pointer ${
              activeSubTab === 'routes'
                ? 'bg-[#0a1628] text-[#00e676] border border-[#00e676]'
                : 'text-[#4a7a9b] hover:text-[#e0f4ff]'
            }`}
          >
            <Navigation className="w-3 h-3" /> All Hubs
          </button>
          <button
            onClick={() => setActiveSubTab('weather')}
            className={`py-1.5 flex items-center justify-center gap-1 transition-all cursor-pointer ${
              activeSubTab === 'weather'
                ? 'bg-[#0a1628] text-[#00e676] border border-[#00e676]'
                : 'text-[#4a7a9b] hover:text-[#e0f4ff]'
            }`}
          >
            <CloudRain className="w-3 h-3" /> Live Weather
          </button>
          <button
            onClick={() => setActiveSubTab('controls')}
            className={`py-1.5 flex items-center justify-center gap-1 transition-all cursor-pointer ${
              activeSubTab === 'controls'
                ? 'bg-[#0a1628] text-[#00e676] border border-[#00e676]'
                : 'text-[#4a7a9b] hover:text-[#e0f4ff]'
            }`}
          >
            <Sliders className="w-3 h-3" /> Sliders
          </button>
        </div>

        {/* TAB 1: MULTI-AREA ROUTE NAVIGATOR (ANY TO ANY PUNE HUB) */}
        {activeSubTab === 'routes' && (
          <div className="space-y-3 animate-in fade-in duration-150">
            {/* Origin & Destination Selectors */}
            <div className="space-y-2 bg-[#050d1a] p-3 border border-[#00e676]/30">
              <div>
                <label className="text-[9px] uppercase tracking-[0.2em] text-[#00e676] font-bold flex items-center gap-1.5 mb-1">
                  <MapPin className="w-3 h-3 text-[#00e676]" /> ORIGIN (STARTING AREA):
                </label>
                <select
                  value={originHubId}
                  onChange={(e) => handleOriginChange(e.target.value)}
                  className="w-full bg-[#0a1628] border border-[#00e676]/50 text-xs text-[#e0f4ff] p-2 focus:border-[#00e676] focus:outline-none cursor-pointer"
                >
                  {PUNE_HUBS.map((hub) => (
                    <option key={hub.id} value={hub.id}>
                      {hub.name} ({hub.area})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[9px] uppercase tracking-[0.2em] text-[#00e676] font-bold flex items-center gap-1.5 mb-1">
                  <MapPin className="w-3 h-3 text-[#10B981]" /> DESTINATION (ENDING AREA):
                </label>
                <select
                  value={destinationHubId}
                  onChange={(e) => handleDestinationChange(e.target.value)}
                  className="w-full bg-[#0a1628] border border-[#00e676]/50 text-xs text-[#e0f4ff] p-2 focus:border-[#00e676] focus:outline-none cursor-pointer"
                >
                  {PUNE_HUBS.map((hub) => (
                    <option key={hub.id} value={hub.id} disabled={hub.id === originHubId}>
                      {hub.name} ({hub.area})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Popular Corridors Quick Buttons */}
            <div className="space-y-1.5">
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#4a7a9b] font-bold">
                POPULAR PUNE CORRIDORS:
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {POPULAR_CORRIDORS.map((corridor) => {
                  const isSelected = originHubId === corridor.from && destinationHubId === corridor.to;
                  return (
                    <button
                      key={corridor.id}
                      onClick={() => {
                        if (onHubsChange) {
                          onHubsChange(corridor.from, corridor.to);
                        } else {
                          onCorridorChange(corridor.id);
                        }
                      }}
                      className={`p-2 text-left border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#052e1c] border-[#00e676] text-[#00e676] shadow-[0_0_10px_rgba(0,230,118,0.25)]'
                          : 'bg-[#050d1a] border-[#00e676]/25 hover:border-[#00e676]/60 text-[#e0f4ff]'
                      }`}
                    >
                      <span className="text-[10px] font-bold block truncate">{corridor.label}</span>
                      <span className="text-[8px] text-[#4a7a9b] block truncate">{corridor.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grid Scoping Toggle (Requirement: show grid only along route from start to end) */}
            {onToggleGridCorridorScoped && (
              <div
                onClick={onToggleGridCorridorScoped}
                className="bg-[#050d1a] border border-[#00e676]/40 p-2.5 flex items-center justify-between cursor-pointer hover:border-[#00e676] transition-all"
              >
                <div className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-[#00e676]" />
                  <div>
                    <span className="text-[10px] font-bold text-[#e0f4ff] uppercase tracking-wider block">
                      Grid Display Scope:
                    </span>
                    <span className="text-[9px] text-[#4a7a9b]">
                      {isGridCorridorScoped ? 'Focused on active journey (Start to End)' : 'Showing entire city mesh'}
                    </span>
                  </div>
                </div>
                <span className={`text-[9px] font-bold px-2 py-0.5 border ${
                  isGridCorridorScoped
                    ? 'bg-[#00e676] text-[#050d1a] border-[#00e676]'
                    : 'bg-[#0a1628] text-[#4a7a9b] border-[#4a7a9b]/40'
                }`}>
                  {isGridCorridorScoped ? 'ROUTE ONLY' : 'FULL CITY'}
                </span>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LIVE WEATHER & ROAD CONDITION INTELLIGENCE */}
        {activeSubTab === 'weather' && (
          <div className="space-y-3 animate-in fade-in duration-150">
            {/* Live Weather Metrics Card */}
            <div className="bg-[#050d1a] p-3 border border-[#00e676]/40 space-y-2">
              <div className="flex items-center justify-between border-b border-[#00e676]/20 pb-2">
                <div className="flex items-center gap-2">
                  <Radio className="w-3.5 h-3.5 text-[#00e676] animate-pulse" />
                  <span className="text-[10px] font-display font-bold text-[#00e676] uppercase tracking-wider">
                    {liveWeather?.isLiveFeed ? 'ONLINE WEATHER SYNC (OPEN-METEO)' : 'ENVIRONMENT TELEMETRY'}
                  </span>
                </div>
                <span className="text-[9px] text-[#4a7a9b] font-mono">
                  {liveWeather?.lastUpdated || 'Pune Metro'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[9px] text-[#4a7a9b] uppercase block">Condition:</span>
                  <span className="font-bold text-[#e0f4ff] text-[11px] block truncate">
                    {liveWeather?.conditionDescription || 'Clear & Stable'}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-[#4a7a9b] uppercase block">Precipitation:</span>
                  <span className="font-bold text-[#00e676] text-[11px] block">
                    {rainfallMm} mm/h
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-[#4a7a9b] uppercase block">Soil Soak:</span>
                  <span className="font-bold text-[#e0f4ff] text-[11px] block">
                    {liveWeather?.subgradeMoisturePct ?? 35}% Moisture
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-[#4a7a9b] uppercase block">Road Softening:</span>
                  <span className={`font-bold text-[11px] block ${
                    (liveWeather?.pavementSofteningIndex ?? 0) > 0.6 ? 'text-[#EF4444]' : 'text-[#10B981]'
                  }`}>
                    {Math.round((liveWeather?.pavementSofteningIndex ?? 0.25) * 100)}% Index
                  </span>
                </div>
              </div>
            </div>

            {/* Environmental Presets */}
            {onApplyWeatherPreset && (
              <div className="space-y-1.5">
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#4a7a9b] font-bold">
                  APPLY WEATHER & SEASON PRESET:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => onApplyWeatherPreset('live')}
                    className="p-2 bg-[#050d1a] hover:bg-[#0a1628] border border-[#00e676] text-[#00e676] text-[10px] uppercase font-bold flex items-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(0,230,118,0.2)]"
                  >
                    <Radio className="w-3.5 h-3.5" /> 📡 Live Pune Sync
                  </button>
                  <button
                    onClick={() => onApplyWeatherPreset('monsoon')}
                    className="p-2 bg-[#050d1a] hover:bg-[#0a1628] border border-[#00e676]/40 hover:border-[#00e676] text-[#e0f4ff] text-[10px] uppercase font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <CloudRain className="w-3.5 h-3.5 text-[#00e676]" /> 🌧️ Monsoon (80mm)
                  </button>
                  <button
                    onClick={() => onApplyWeatherPreset('summer')}
                    className="p-2 bg-[#050d1a] hover:bg-[#0a1628] border border-[#00e676]/40 hover:border-[#00e676] text-[#e0f4ff] text-[10px] uppercase font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5 text-amber-400" /> ☀️ Summer (41°C)
                  </button>
                  <button
                    onClick={() => onApplyWeatherPreset('rush_hour')}
                    className="p-2 bg-[#050d1a] hover:bg-[#0a1628] border border-[#00e676]/40 hover:border-[#00e676] text-[#e0f4ff] text-[10px] uppercase font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-400" /> 🚗 Rush Hour (145%)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SLIDERS & PERSPECTIVES */}
        {activeSubTab === 'controls' && (
          <div className="space-y-3 animate-in fade-in duration-150">
            {/* Stakeholder Perspective Switcher */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-[0.2em] text-[#4a7a9b] font-semibold flex items-center justify-between">
                <span>STAKEHOLDER PERSPECTIVE</span>
                <span className="text-[#00e676] font-display">{gridMode.toUpperCase()}</span>
              </label>
              <div className="grid grid-cols-3 gap-1 bg-[#050d1a] p-1 border border-[#00e676]/30 text-[10px] uppercase tracking-[0.15em]">
                <button
                  onClick={() => onGridModeChange('driver')}
                  className={`py-1.5 flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    gridMode === 'driver'
                      ? 'bg-[#0a1628] text-[#00e676] font-bold border border-[#00e676]'
                      : 'text-[#4a7a9b] hover:text-[#e0f4ff]'
                  }`}
                >
                  <Car className="w-3 h-3" /> Driver
                </button>
                <button
                  onClick={() => onGridModeChange('fleet')}
                  className={`py-1.5 flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    gridMode === 'fleet'
                      ? 'bg-[#0a1628] text-[#00e676] font-bold border border-[#00e676]'
                      : 'text-[#4a7a9b] hover:text-[#e0f4ff]'
                  }`}
                >
                  <Truck className="w-3 h-3" /> Freight
                </button>
                <button
                  onClick={() => onGridModeChange('city')}
                  className={`py-1.5 flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    gridMode === 'city'
                      ? 'bg-[#0a1628] text-[#00e676] font-bold border border-[#00e676]'
                      : 'text-[#4a7a9b] hover:text-[#e0f4ff]'
                  }`}
                >
                  <Building2 className="w-3 h-3" /> City DOT
                </button>
              </div>
            </div>

            {/* Slider 1: Precipitation Influx */}
            <div className="space-y-1.5 bg-[#050d1a] p-3 border border-[#00e676]/30">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em]">
                <span className="text-[#4a7a9b] flex items-center gap-1.5">
                  <CloudRain className="w-3 h-3 text-[#00e676]" />
                  Rain Intensity
                </span>
                <span className="font-bold text-[#00e676]">{rainfallMm} MM/H</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={rainfallMm}
                onChange={(e) => onRainfallChange(Number(e.target.value))}
                className="w-full h-1 bg-[#0a1628] appearance-none cursor-pointer accent-[#00e676]"
              />
              <div className="flex justify-between text-[9px] text-[#4a7a9b] uppercase tracking-[0.15em]">
                <span>0 (Dry)</span>
                <span>40 (Moderate)</span>
                <span>80+ (Cloudburst)</span>
              </div>
            </div>

            {/* Slider 2: Commuter Flow Multiplier */}
            <div className="space-y-1.5 bg-[#050d1a] p-3 border border-[#00e676]/30">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em]">
                <span className="text-[#4a7a9b] flex items-center gap-1.5">
                  <Car className="w-3 h-3 text-[#00e676]" />
                  Commuter Traffic Volume
                </span>
                <span className="font-bold text-[#00e676]">{trafficMultiplier}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="150"
                step="5"
                value={trafficMultiplier}
                onChange={(e) => onTrafficChange(Number(e.target.value))}
                className="w-full h-1 bg-[#0a1628] appearance-none cursor-pointer accent-[#00e676]"
              />
              <div className="flex justify-between text-[9px] text-[#4a7a9b] uppercase tracking-[0.15em]">
                <span>50% (Night)</span>
                <span>100% (Baseline)</span>
                <span>150% (Gridlock)</span>
              </div>
            </div>

            {/* 3D Buildings Toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-[#00e676]/30 text-[11px] uppercase tracking-[0.15em]">
              <span className="text-[#4a7a9b] flex items-center gap-1.5">
                <Building2 className="w-3 h-3 text-[#00e676]" /> 3D City Facades
              </span>
              <button
                onClick={onToggle3DBuildings}
                className={`px-3 py-0.5 text-[10px] font-bold border transition-all cursor-pointer ${
                  show3DBuildings
                    ? 'bg-[#00e676] text-[#050d1a] border-[#00e676]'
                    : 'bg-[#050d1a] text-[#4a7a9b] border-[#00e676]/40'
                }`}
              >
                {show3DBuildings ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
          </div>
        )}

        {/* Demo Scenario Walkthrough Button */}
        <button
          onClick={onToggleScenario}
          className={`w-full py-2.5 px-4 font-body text-xs font-bold tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-all cursor-pointer ${
            isPlayingScenario
              ? 'bg-[#991b1b] hover:bg-[#B91C1C] text-[#e0f4ff] border border-[#991b1b] shadow-[0_0_20px_rgba(153,27,27,0.5)]'
              : 'bg-[#00e676] hover:bg-[#bbf7d0] text-[#050d1a] shadow-[0_0_20px_rgba(0,230,118,0.4)]'
          }`}
        >
          {isPlayingScenario ? (
            <>
              <Square className="w-3.5 h-3.5 fill-[#e0f4ff]" />
              HALT PRESENTATION
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-[#050d1a]" />
              ▶ RUN 6-PHASE PRESENTATION
            </>
          )}
        </button>
      </div>
    </div>
  );
};
