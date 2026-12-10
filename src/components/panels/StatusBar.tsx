import React, { useState } from 'react';
import { Activity, CloudRain, Cpu, Radio, Globe, ChevronUp, ChevronDown, Eye, EyeOff, Compass } from 'lucide-react';
import { DecoCorners } from '../common/DecoCorners';

interface StatusBarProps {
  activeHexCount: number;
  avgStress: number;
  rainfallMm: number;
  isPlayingScenario: boolean;
  scenarioPhase?: string;
  onOpenTokenSettings?: () => void;
  hasToken: boolean;
  isZenMode?: boolean;
  onToggleZenMode?: () => void;
  onOpenPlanner?: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  activeHexCount,
  avgStress,
  rainfallMm,
  isPlayingScenario,
  scenarioPhase,
  onOpenTokenSettings,
  isZenMode = false,
  onToggleZenMode
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getStressBadge = (stress: number) => {
    if (stress >= 80) {
      return {
        bg: 'bg-rose-100 text-rose-800 border-rose-400',
        text: 'CRITICAL OVERLOAD'
      };
    }
    if (stress >= 65) {
      return {
        bg: 'bg-amber-100 text-amber-800 border-amber-400',
        text: 'ELEVATED WEAR'
      };
    }
    return {
      bg: 'bg-emerald-100 text-emerald-800 border-emerald-500',
      text: 'BALANCED / OPTIMAL'
    };
  };

  const badge = getStressBadge(avgStress);

  if (isZenMode) {
    return (
      <header className="absolute top-[72px] right-4 z-20 pointer-events-auto select-none font-body">
        <button
          onClick={onToggleZenMode}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white/95 backdrop-blur-md border border-[#059669] text-[#047857] text-[10px] uppercase font-bold tracking-widest hover:bg-[#059669] hover:text-white transition-all cursor-pointer shadow-lg"
          title="Exit Zen Mode / Show Overlays"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>SHOW UI</span>
        </button>
      </header>
    );
  }

  return (
    <header className="absolute top-[72px] left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none select-none font-body">
      {/* Telemetry Metrics Bar */}
      {!isCollapsed ? (
        <div className="hidden lg:flex items-center gap-5 bg-white/95 backdrop-blur-md border border-[#059669]/60 px-5 py-2 shadow-lg pointer-events-auto relative animate-in fade-in duration-200">
          <DecoCorners />
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-slate-700">
            <Cpu className="w-3.5 h-3.5 text-[#059669]" />
            <span className="text-slate-500">H3 RES-VIII:</span>
            <span className="font-bold text-[#047857]">{activeHexCount} NODES</span>
          </div>

          <div className="h-4 w-[1px] bg-slate-200" />

          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-slate-700">
            <CloudRain className="w-3.5 h-3.5 text-[#059669]" />
            <span className="text-slate-500">PRECIP:</span>
            <span className="font-bold text-slate-900">{rainfallMm} MM/H</span>
          </div>

          <div className="h-4 w-[1px] bg-slate-200" />

          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.15em]">
            <Activity className="w-3.5 h-3.5 text-[#059669]" />
            <span className="text-slate-500">NETWORK STRESS:</span>
            <span className={`px-2 py-0.5 border text-[10px] font-display font-bold tracking-[0.15em] ${badge.bg}`}>
              {avgStress}% • {badge.text}
            </span>
          </div>

          {isPlayingScenario && scenarioPhase && (
            <span className="bg-emerald-50 border border-[#059669] text-[#047857] text-[9px] font-display font-bold px-2.5 py-0.5 uppercase tracking-[0.2em] animate-pulse">
              {scenarioPhase}
            </span>
          )}
        </div>
      ) : (
        <div />
      )}

      {/* Engine Status & Quick Controls */}
      <div className="flex items-center gap-2 pointer-events-auto ml-auto">
        {/* Toggle metrics bar */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex items-center justify-center p-2 bg-white/95 border border-slate-300 text-slate-600 hover:text-[#047857] hover:border-[#059669] transition-colors cursor-pointer shadow-sm"
          title={isCollapsed ? 'Show Telemetry Stats' : 'Minimize Stats'}
        >
          {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>

        {/* Zen Mode toggle */}
        {onToggleZenMode && (
          <button
            onClick={onToggleZenMode}
            className="flex items-center gap-1.5 px-3 py-2 text-xs uppercase tracking-[0.15em] font-body font-semibold border transition-all cursor-pointer bg-white/95 text-slate-700 border-slate-300 hover:text-[#047857] hover:border-[#059669] shadow-sm"
            title="Clean View / Zen Mode"
          >
            <EyeOff className="w-3.5 h-3.5 text-[#059669]" />
            <span className="hidden sm:inline">ZEN</span>
          </button>
        )}

        {/* OpenFreeMap engine status button */}
        <button
          onClick={onOpenTokenSettings}
          className="flex items-center gap-2 px-3.5 py-2 text-xs uppercase tracking-[0.18em] font-body font-bold border transition-all cursor-pointer bg-white/95 text-[#047857] border-[#059669] hover:bg-[#059669] hover:text-white shadow-md"
          title="OpenFreeMap Light Vector Tiles — 100% Free & Open (No API Key Required)"
        >
          <Globe className="w-3.5 h-3.5 animate-spin-slow" />
          <span>LIGHT MAP • FREE</span>
        </button>
      </div>
    </header>
  );
};
