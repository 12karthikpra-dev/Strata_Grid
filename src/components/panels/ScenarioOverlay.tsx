import React, { useState } from 'react';
import { Square, ChevronRight, ChevronLeft, Play, Pause, AlertTriangle, CheckCircle2, Zap, X } from 'lucide-react';
import { DemoScenarioStep } from '../../types';
import { DecoCorners } from '../common/DecoCorners';

interface ScenarioOverlayProps {
  currentStep: DemoScenarioStep;
  currentStepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  isPaused?: boolean;
  progressPct?: number;
  speedMultiplier?: 1 | 1.5;
  onTogglePause?: () => void;
  onToggleSpeed?: () => void;
  onNext: () => void;
  onPrev: () => void;
  onStop: () => void;
  onGoToStep: (idx: number) => void;
  isDocked?: boolean;
  onClose?: () => void;
}

const PHASE_NAMES = [
  { roman: 'I', label: 'Baseline' },
  { roman: 'II', label: 'Monsoon' },
  { roman: 'III', label: 'GPS Overload' },
  { roman: 'IV', label: 'AI Balance' },
  { roman: 'V', label: 'Freight Ring' },
  { roman: 'VI', label: 'Equilibrium' }
];

export const ScenarioOverlay: React.FC<ScenarioOverlayProps> = ({
  currentStep,
  currentStepIndex,
  totalSteps,
  isPlaying: _isPlaying,
  isPaused = false,
  progressPct = 0,
  speedMultiplier = 1,
  onTogglePause,
  onToggleSpeed,
  onNext,
  onPrev,
  onStop,
  onGoToStep,
  isDocked = false,
  onClose
}) => {
  const metrics = currentStep.metrics;

  const wrapperClass = isDocked
    ? 'w-full pointer-events-auto select-none font-body'
    : 'absolute top-[128px] left-1/2 -translate-x-1/2 z-30 w-[95%] max-w-3xl pointer-events-auto select-none font-body transition-all animate-in fade-in duration-300';

  return (
    <div className={wrapperClass}>
      <div className="bg-[#0a1628]/95 backdrop-blur-xl border-2 border-[#00e676] p-4 sm:p-5 shadow-[0_0_40px_rgba(0,0,0,0.95)] text-[#e0f4ff] relative overflow-hidden">
        <DecoCorners />

        {/* Dynamic Art Deco Progress Bar along top edge */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#050d1a]">
          <div
            className="h-full bg-gradient-to-r from-[#00e676] via-[#bbf7d0] to-[#00e676] transition-all duration-100 ease-linear shadow-[0_0_8px_rgba(0,230,118,0.8)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Top gold accent diamond */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2">
          <div className="w-16 h-[1px] bg-[#00e676]" />
          <div className="w-2.5 h-2.5 bg-[#00e676] rotate-45" />
          <div className="w-16 h-[1px] bg-[#00e676]" />
        </div>

        {/* Header row with Phase Pill and Playback Controls */}
        <div className="flex items-center justify-between gap-2 pt-1 border-b border-[#00e676]/20 pb-3">
          <div className="flex items-center gap-2">
            <span className="bg-[#050d1a] text-[#00e676] border border-[#00e676] text-[10px] font-display font-bold px-2.5 py-1 uppercase tracking-[0.2em] shadow-[0_0_10px_rgba(0,230,118,0.3)]">
              PHASE {PHASE_NAMES[currentStepIndex]?.roman || currentStepIndex + 1} OF VI
            </span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-[#4a7a9b]' : 'bg-[#10B981] animate-ping'}`} />
              <span className="text-[9px] uppercase font-body tracking-[0.15em] text-[#00e676]/80 hidden sm:inline">
                {isPaused ? 'PAUSED' : 'ORCHESTRATING'}
              </span>
            </div>
          </div>

          {/* Interactive Player Controls */}
          <div className="flex items-center gap-1 bg-[#050d1a] p-1 border border-[#00e676]/50">
            <button
              onClick={onPrev}
              disabled={currentStepIndex === 0}
              className="p-1 text-[#4a7a9b] hover:text-[#00e676] disabled:opacity-25 transition-colors cursor-pointer"
              title="Previous phase"
              aria-label="Previous Phase"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {onTogglePause && (
              <button
                onClick={onTogglePause}
                className="px-2 py-1 text-[#00e676] hover:bg-[#00e676]/10 text-[9px] font-display font-bold tracking-wider uppercase flex items-center gap-1 transition-colors cursor-pointer"
                title={isPaused ? 'Resume playback' : 'Pause playback'}
              >
                {isPaused ? <Play className="w-3 h-3 fill-[#00e676]" /> : <Pause className="w-3 h-3" />}
                {isPaused ? 'RESUME' : 'PAUSE'}
              </button>
            )}

            {onToggleSpeed && (
              <button
                onClick={onToggleSpeed}
                className="px-1.5 py-1 text-[9px] font-display font-bold tracking-wider uppercase border border-[#00e676]/30 hover:border-[#00e676] text-[#00e676] cursor-pointer"
                title="Toggle playback speed"
              >
                {speedMultiplier}x
              </button>
            )}

            <button
              onClick={onNext}
              disabled={currentStepIndex === totalSteps - 1}
              className="p-1 text-[#4a7a9b] hover:text-[#00e676] disabled:opacity-25 transition-colors cursor-pointer"
              title="Next phase"
              aria-label="Next Phase"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={onStop}
              className="px-2 py-1 bg-[#991b1b] hover:bg-[#B91C1C] text-[#bbf7d0] text-[9px] font-display font-bold tracking-[0.15em] uppercase flex items-center gap-1 transition-all cursor-pointer"
              title="Exit demo scenario"
            >
              <Square className="w-3 h-3 fill-[#bbf7d0]" />
              HALT
            </button>

            {isDocked && onClose && (
              <button
                onClick={onClose}
                className="p-1 text-[#4a7a9b] hover:text-[#00e676] transition-colors cursor-pointer ml-1"
                title="Minimize panel"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Narrative Title & Caption */}
        <div className="mt-3">
          <h3 className="text-sm sm:text-base font-display font-bold text-[#e0f4ff] leading-snug tracking-[0.1em] uppercase">
            {currentStep.title}
          </h3>
          <p className="text-xs font-body text-[#e0f4ff]/85 mt-1 leading-relaxed tracking-wide">
            {currentStep.caption}
          </p>
        </div>

        {/* Prominent Problem vs Solution Banner */}
        {currentStep.bannerType && currentStep.bannerHeadline && (
          <div
            className={`mt-3 p-3 border ${
              currentStep.bannerType === 'problem'
                ? 'bg-[#1C0F0F]/90 border-[#991b1b] shadow-[0_0_20px_rgba(153,27,27,0.3)]'
                : currentStep.bannerType === 'solution'
                ? 'bg-[#141A14]/90 border-[#00e676] shadow-[0_0_20px_rgba(0,230,118,0.25)]'
                : 'bg-[#050d1a] border-[#00e676]/40'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {currentStep.bannerType === 'problem' ? (
                <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
              ) : currentStep.bannerType === 'solution' ? (
                <Zap className="w-4 h-4 text-[#00e676] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              )}
              <div>
                <h4
                  className={`text-[11px] font-display font-bold uppercase tracking-[0.15em] ${
                    currentStep.bannerType === 'problem'
                      ? 'text-[#FCA5A5]'
                      : currentStep.bannerType === 'solution'
                      ? 'text-[#00e676]'
                      : 'text-[#e0f4ff]'
                  }`}
                >
                  {currentStep.bannerHeadline}
                </h4>
                <p className="text-[10px] sm:text-[11px] font-body text-[#e0f4ff]/80 mt-0.5 leading-snug">
                  {currentStep.bannerDetail}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Live Presentation Telemetry Metrics */}
        {metrics && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
            <div className="bg-[#050d1a] p-2 border border-[#00e676]/30 text-center">
              <span className="text-[8px] uppercase font-display tracking-[0.2em] text-[#4a7a9b] block">
                AXLE STRAIN
              </span>
              <span
                className={`text-base sm:text-lg font-display font-bold block mt-0.5 ${
                  metrics.statusColor === 'red'
                    ? 'text-[#EF4444]'
                    : metrics.statusColor === 'gold'
                    ? 'text-[#00e676]'
                    : 'text-[#10B981]'
                }`}
              >
                {metrics.strainPct}%
              </span>
            </div>

            <div className="bg-[#050d1a] p-2 border border-[#00e676]/30 text-center">
              <span className="text-[8px] uppercase font-display tracking-[0.2em] text-[#4a7a9b] block">
                INTEGRITY
              </span>
              <span className="text-[11px] sm:text-xs font-display font-bold text-[#e0f4ff] block mt-0.5 truncate">
                {metrics.conditionText}
              </span>
            </div>

            <div className="bg-[#050d1a] p-2 border border-[#00e676]/30 text-center">
              <span className="text-[8px] uppercase font-display tracking-[0.2em] text-[#4a7a9b] block">
                TRANSIT TIME
              </span>
              <span className="text-base sm:text-lg font-display font-bold text-[#bbf7d0] block mt-0.5">
                {metrics.commuteMin}m
              </span>
            </div>

            <div className="bg-[#050d1a] p-2 border border-[#00e676]/30 text-center">
              <span className="text-[8px] uppercase font-display tracking-[0.2em] text-[#4a7a9b] block">
                SAVINGS
              </span>
              <span className="text-[11px] sm:text-xs font-display font-bold text-[#00e676] block mt-0.5 truncate">
                {metrics.impactSavings}
              </span>
            </div>
          </div>
        )}

        {/* Roman Numeral Scrubber Buttons (Phases I - VI) */}
        <div className="grid grid-cols-6 gap-1.5 mt-3 pt-2.5 border-t border-[#00e676]/30">
          {Array.from({ length: totalSteps }).map((_, idx) => {
            const info = PHASE_NAMES[idx] || { roman: `${idx + 1}`, label: `Phase ${idx + 1}` };
            const isActive = idx === currentStepIndex;
            const isPast = idx < currentStepIndex;

            return (
              <button
                key={idx}
                onClick={() => onGoToStep(idx)}
                className={`py-1 px-0.5 transition-all border cursor-pointer uppercase flex flex-col items-center justify-center ${
                  isActive
                    ? 'bg-[#00e676] text-[#050d1a] border-[#00e676] shadow-[0_0_15px_rgba(0,230,118,0.6)] font-bold'
                    : isPast
                    ? 'bg-[#0a1628] text-[#00e676] border-[#00e676]/50 hover:bg-[#00e676]/10'
                    : 'bg-[#050d1a] text-[#4a7a9b] border-[#00e676]/20 hover:border-[#00e676]/50 hover:text-[#e0f4ff]'
                }`}
                title={`Jump to Phase ${info.roman}: ${info.label}`}
              >
                <span className="text-[9px] font-display font-bold">{info.roman}</span>
                <span className="text-[7px] font-body tracking-wider opacity-85 truncate max-w-[45px] hidden sm:block">
                  {info.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
