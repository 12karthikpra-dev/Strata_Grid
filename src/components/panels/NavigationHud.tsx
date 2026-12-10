import React, { useState } from 'react';
import {
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  RotateCw,
  Flag,
  Navigation,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  SkipForward,
  Compass,
  X,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { GeoRouteOption, NavigationStep } from '../../types';
import { PuneHub } from '../../data/puneHubs';

interface NavigationHudProps {
  route: GeoRouteOption;
  originHub: PuneHub;
  destinationHub: PuneHub;
  steps: NavigationStep[];
  currentStepIndex: number;
  progress: number; // 0..1
  isDriving: boolean;
  isFollowCamera: boolean;
  onToggleDriving: () => void;
  onToggleFollowCamera: () => void;
  onSelectStep: (index: number) => void;
  onExitNavigation: () => void;
}

function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  return `${Math.max(50, Math.round(meters / 10) * 10)} m`;
}

function formatEta(remainingMinutes: number): string {
  const eta = new Date(Date.now() + remainingMinutes * 60 * 1000);
  return eta.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function ManeuverIcon({ type, modifier, className = 'w-7 h-7' }: { type: string; modifier?: string; className?: string }) {
  const mod = (modifier || '').toLowerCase();
  if (type === 'arrive') return <Flag className={className} />;
  if (type === 'roundabout' || type === 'rotary') return <RotateCw className={className} />;
  if (mod.includes('left')) return <CornerUpLeft className={className} />;
  if (mod.includes('right')) return <CornerUpRight className={className} />;
  if (type === 'depart') return <Navigation className={className} />;
  return <ArrowUp className={className} />;
}

export const NavigationHud: React.FC<NavigationHudProps> = ({
  route,
  originHub,
  destinationHub,
  steps,
  currentStepIndex,
  progress,
  isDriving,
  isFollowCamera,
  onToggleDriving,
  onToggleFollowCamera,
  onSelectStep,
  onExitNavigation
}) => {
  const [showAllSteps, setShowAllSteps] = useState(false);

  const safeSteps = steps.length > 0 ? steps : [];
  const activeStep = safeSteps[Math.min(currentStepIndex, Math.max(0, safeSteps.length - 1))];
  const nextStep = safeSteps[currentStepIndex + 1];

  const remainingRatio = Math.max(0, 1 - progress);
  const remainingMin = Math.max(1, Math.round(route.durationMin * remainingRatio));
  const remainingKm = Math.max(0.1, Number((route.distanceKm * remainingRatio).toFixed(1)));
  const isCoop = route.type === 'cooperative';

  return (
    <>
      {/* TOP GOOGLE-MAPS-STYLE TURN-BY-TURN BANNER */}
      <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-xl pointer-events-auto select-none font-body">
        <div
          className={`border-2 shadow-[0_10px_40px_rgba(0,0,0,0.85)] backdrop-blur-md transition-colors ${
            isCoop
              ? 'bg-[#062e20]/95 border-[#00e676] text-[#e0f4ff]'
              : 'bg-[#2a0b0e]/95 border-rose-500 text-[#ffe4e6]'
          }`}
        >
          {/* Active Turn Row */}
          <div className="p-3.5 sm:p-4 flex items-center gap-3.5">
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center border ${
                isCoop
                  ? 'bg-[#00e676] text-[#050d1a] border-[#bbf7d0]'
                  : 'bg-rose-600 text-white border-rose-300'
              }`}
            >
              <ManeuverIcon
                type={activeStep?.maneuverType || 'depart'}
                modifier={activeStep?.modifier}
                className="w-7 h-7 sm:w-8 sm:h-8"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-lg sm:text-xl font-mono font-black tracking-tight text-white">
                  {activeStep && activeStep.distanceMeters > 0
                    ? formatDistance(activeStep.distanceMeters)
                    : `${remainingKm} km`}
                </span>
                <span
                  className={`text-[9px] font-mono font-bold px-2 py-0.5 uppercase border ${
                    isCoop
                      ? 'bg-[#050d1a] text-[#00e676] border-[#00e676]/50'
                      : 'bg-black/50 text-rose-300 border-rose-500/60'
                  }`}
                >
                  STEP {Math.min(currentStepIndex + 1, Math.max(1, safeSteps.length))} / {Math.max(1, safeSteps.length)}
                </span>
              </div>

              <div className="text-sm sm:text-base font-display font-bold text-white truncate mt-0.5">
                {activeStep?.instruction || `Follow ${route.name}`}
              </div>

              <div className="flex items-center gap-2 text-[11px] opacity-80 mt-0.5 truncate">
                <span className="truncate">{activeStep?.roadName || `${originHub.name} ➔ ${destinationHub.name}`}</span>
                {nextStep && (
                  <span className="hidden sm:inline text-[10px] opacity-75">
                    • Then: {nextStep.instruction}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={() => setShowAllSteps((prev) => !prev)}
              className="px-2.5 py-2 bg-black/35 hover:bg-black/60 border border-white/20 text-[10px] font-display font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer shrink-0"
              title="View all turn-by-turn directions"
            >
              <span>STEPS</span>
              {showAllSteps ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Expandable Turn-by-Turn Steps List */}
          {showAllSteps && safeSteps.length > 0 && (
            <div className="max-h-60 overflow-y-auto border-t border-white/15 bg-[#050d1a]/95 divide-y divide-white/10">
              {safeSteps.map((step, idx) => {
                const isCurrent = idx === currentStepIndex;
                return (
                  <button
                    key={step.id}
                    onClick={() => {
                      onSelectStep(idx);
                      setShowAllSteps(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center gap-3 transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#00e676]/15 text-[#00e676]'
                        : 'hover:bg-white/5 text-[#e0f4ff]/85'
                    }`}
                  >
                    <div className="w-7 h-7 shrink-0 flex items-center justify-center bg-[#0a1628] border border-white/15">
                      <ManeuverIcon type={step.maneuverType} modifier={step.modifier} className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate">{step.instruction}</div>
                      <div className="text-[10px] text-[#4a7a9b] truncate">{step.roadName}</div>
                    </div>
                    <div className="text-[11px] font-mono text-right shrink-0">
                      <div>{step.distanceMeters > 0 ? formatDistance(step.distanceMeters) : 'Goal'}</div>
                      {step.durationSec > 0 && (
                        <div className="text-[9px] text-[#4a7a9b]">{Math.max(1, Math.round(step.durationSec / 60))} min</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM GOOGLE-MAPS-STYLE TRIP SUMMARY & CONTROLS */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-2xl pointer-events-auto select-none font-body">
        <div className="bg-[#0a1628]/95 backdrop-blur-md border-2 border-[#00e676] px-4 py-3 shadow-[0_0_40px_rgba(0,0,0,0.95)] flex flex-wrap items-center justify-between gap-3">
          {/* ETA & Remaining Metrics */}
          <div className="flex items-center gap-4">
            <div>
              <div className="text-xl sm:text-2xl font-mono font-black text-[#00e676] leading-none">
                {remainingMin} min
              </div>
              <div className="text-[11px] text-[#4a7a9b] mt-1 font-mono">
                {remainingKm} km • ETA <span className="text-[#e0f4ff] font-bold">{formatEta(remainingMin)}</span>
              </div>
            </div>

            <div className="h-8 w-[1px] bg-[#00e676]/25 hidden sm:block" />

            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-wider">
                {isCoop ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-[#00e676]" />
                    <span className="text-[#00e676]">ROAD-SAFE DETOUR</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-rose-400">CONGESTED ROUTE</span>
                  </>
                )}
              </div>
              <div className="text-[10px] text-[#4a7a9b] mt-0.5 truncate max-w-[200px]">
                {route.engineUsed ? `Engine: ${route.engineUsed}` : `${originHub.name} ➔ ${destinationHub.name}`}
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={onToggleDriving}
              className="px-3 py-2 bg-[#00e676] text-[#050d1a] hover:bg-[#bbf7d0] font-display font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
              title={isDriving ? 'Pause simulated drive' : 'Resume simulated drive'}
            >
              {isDriving ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isDriving ? 'PAUSE' : 'DRIVE'}</span>
            </button>

            <button
              onClick={() => onSelectStep(Math.min(safeSteps.length - 1, currentStepIndex + 1))}
              disabled={currentStepIndex >= safeSteps.length - 1}
              className="px-2.5 py-2 bg-[#050d1a] border border-[#00e676]/40 text-[#e0f4ff] hover:border-[#00e676] hover:text-[#00e676] disabled:opacity-40 text-[10px] font-display font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
              title="Jump to next maneuver"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">NEXT TURN</span>
            </button>

            <button
              onClick={onToggleFollowCamera}
              className={`px-2.5 py-2 border text-[10px] font-display font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors ${
                isFollowCamera
                  ? 'bg-[#00e676]/20 border-[#00e676] text-[#00e676]'
                  : 'bg-[#050d1a] border-[#4a7a9b]/50 text-[#4a7a9b] hover:text-[#e0f4ff]'
              }`}
              title="Toggle 3D camera auto-follow"
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden md:inline">RE-CENTER</span>
            </button>

            <button
              onClick={onExitNavigation}
              className="px-3 py-2 bg-rose-700 hover:bg-rose-600 text-white font-display font-bold text-[11px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
              title="Exit Turn-by-Turn Navigation"
            >
              <X className="w-3.5 h-3.5" />
              <span>EXIT</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
