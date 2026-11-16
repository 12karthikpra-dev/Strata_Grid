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
  onToggleZenMode,
  onOpenPlanner
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getStressBadge = (stress: number) => {
    if (stress >= 80) {
      return {
        bg: 'bg-[#991b1b]/40 text-[#bbf7d0] border-[#991b1b]',
        text: 'CRITICAL OVERLOAD'
      };
    }
    if (stress >= 65) {
      return {
        bg: 'bg-[#15803d]/40 text-[#bbf7d0] border-[#00e676]',
        text: 'ELEVATED WEAR'
      };
    }
    return {
      bg: 'bg-[#052e1c]/40 text-[#bbf7d0] border-[#10B981]',
      text: 'BALANCED / OPTIMAL'
    };
  };

  const badge = getStressBadge(avgStress);

  if (isZenMode) {
    return (
      <header className="absolute top-[72px] right-4 z-20 pointer-events-auto select-none font-body">
        <button
          onClick={onToggleZenMode}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#050d1a]/90 backdrop-blur-md border border-[#00e676] text-[#00e676] text-[10px] uppercase font-bold tracking-widest hover:bg-[#00e676] hover:text-[#050d1a] transition-all cursor-pointer shadow-lg"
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
      {/* Brand & Active Mesh Status */}
      <div className="flex items-center gap-3 bg-[#050d1a]/90 backdrop-blur-md border border-[#00e676] px-4 py-2 shadow-[0_0_20px_rgba(0,230,118,0.15)] pointer-events-auto relative">
        <DecoCorners />
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 bg-[#00e676] rotate-45 animate-pulse" />
          <span className="font-display font-bold text-sm tracking-[0.2em] text-[#bbf7d0] uppercase">
            STRATAGRID <span className="text-[#00e676]">AI</span>
          </span>
        </div>
        <div className="h-4 w-[1px] bg-[#00e676]/40" />
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#00e676] flex items-center gap-1.5 font-semibold">
          <Radio className="w-3.5 h-3.5 text-[#00e676]" />
          PUNE METROPOLITAN MESH
        </span>
        {onOpenPlanner && (
          <button
            onClick={onOpenPlanner}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-[#00e676] text-[#050d1a] text-[10px] font-display font-bold uppercase tracking-wider hover:bg-[#bbf7d0] transition-all cursor-pointer shadow-[0_0_12px_rgba(0,230,118,0.5)] ml-1"
            title="Plan route between any areas in Pune"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>PLAN ROUTE</span>
          </button>
        )}
        {isPlayingScenario && scenarioPhase && (
          <span className="bg-[#0c2a4a] border border-[#00e676] text-[#00e676] text-[9px] font-display font-bold px-2.5 py-0.5 uppercase tracking-[0.2em] animate-pulse">
            {scenarioPhase}
          </span>
        )}
      </div>

      {/* Telemetry Metrics Bar */}
      {!isCollapsed && (
        <div className="hidden lg:flex items-center gap-5 bg-[#050d1a]/90 backdrop-blur-md border border-[#00e676]/50 px-5 py-2 shadow-xl pointer-events-auto relative animate-in fade-in duration-200">
          <DecoCorners />
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-[#e0f4ff]">
            <Cpu className="w-3.5 h-3.5 text-[#00e676]" />
            <span className="text-[#4a7a9b]">H3 RES-VIII:</span>
            <span className="font-bold text-[#00e676]">{activeHexCount} NODES</span>
          </div>

          <div className="h-4 w-[1px] bg-[#00e676]/30" />

          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-[#e0f4ff]">
            <CloudRain className="w-3.5 h-3.5 text-[#00e676]" />
            <span className="text-[#4a7a9b]">PRECIP:</span>
            <span className="font-bold text-[#bbf7d0]">{rainfallMm} MM/H</span>
          </div>

          <div className="h-4 w-[1px] bg-[#00e676]/30" />

          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.15em]">
            <Activity className="w-3.5 h-3.5 text-[#00e676]" />
            <span className="text-[#4a7a9b]">NETWORK STRESS:</span>
            <span className={`px-2 py-0.5 border text-[10px] font-display font-bold tracking-[0.15em] ${badge.bg}`}>
              {avgStress}% • {badge.text}
            </span>
          </div>
        </div>
      )}

      {/* Engine Status & Quick Controls */}
      <div className="flex items-center gap-2 pointer-events-auto">
        {/* Toggle metrics bar */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex items-center justify-center p-2 bg-[#050d1a]/90 border border-[#00e676]/40 text-[#4a7a9b] hover:text-[#00e676] hover:border-[#00e676] transition-colors cursor-pointer"
          title={isCollapsed ? 'Show Telemetry Stats' : 'Minimize Stats'}
        >
          {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>

        {/* Zen Mode toggle */}
        {onToggleZenMode && (
          <button
            onClick={onToggleZenMode}
            className="flex items-center gap-1.5 px-3 py-2 text-xs uppercase tracking-[0.15em] font-body font-semibold border transition-all cursor-pointer bg-[#050d1a]/90 text-[#4a7a9b] border-[#00e676]/40 hover:text-[#00e676] hover:border-[#00e676]"
            title="Clean View / Zen Mode"
          >
            <EyeOff className="w-3.5 h-3.5 text-[#00e676]" />
            <span className="hidden sm:inline">ZEN</span>
          </button>
        )}

        {/* OpenFreeMap engine status button */}
        <button
          onClick={onOpenTokenSettings}
          className="flex items-center gap-2 px-3.5 py-2 text-xs uppercase tracking-[0.18em] font-body font-bold border transition-all cursor-pointer bg-[#052e1c]/80 text-[#00e676] border-[#00e676] hover:bg-[#00e676] hover:text-[#050d1a] shadow-[0_0_15px_rgba(0,230,118,0.2)]"
          title="OpenFreeMap Vector Tiles — 100% Free & Open (No API Key Required)"
        >
          <Globe className="w-3.5 h-3.5 animate-spin-slow" />
          <span>OPENFREEMAP • 100% FREE</span>
        </button>
      </div>
    </header>
  );
};
