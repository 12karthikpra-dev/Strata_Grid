import React from 'react';
import {
  X,
  Activity,
  Droplets,
  Truck,
  Gauge,
  ShieldCheck,
  Ban,
  Sparkles
} from 'lucide-react';
import { PuneHexCell } from '../../types';
import { DecoCorners } from '../common/DecoCorners';

interface HexInspectorProps {
  cell: PuneHexCell | null;
  onClose: () => void;
  onToggleClosure: (hexId: string) => void;
  onAskAiAboutCell?: (cell: PuneHexCell) => void;
}

export const HexInspector: React.FC<HexInspectorProps> = ({
  cell,
  onClose,
  onToggleClosure,
  onAskAiAboutCell
}) => {
  if (!cell) return null;

  const isHighRisk = cell.calculatedStress >= 70;
  const stressColor = cell.calculatedStress >= 85
    ? '#991b1b'
    : cell.calculatedStress >= 70
    ? '#00e676'
    : '#10B981';

  return (
    <aside className="absolute top-[124px] right-4 z-20 w-80 md:w-88 pointer-events-auto select-none font-body transition-all animate-in fade-in duration-200">
      <div className="bg-[#0a1628]/95 backdrop-blur-md border border-[#00e676] p-5 shadow-[0_0_30px_rgba(0,0,0,0.9)] text-[#e0f4ff] space-y-4 relative">
        <DecoCorners />

        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#00e676]/40 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-display font-bold uppercase tracking-[0.25em] text-[#00e676] bg-[#050d1a] px-2 py-0.5 border border-[#00e676]/50">
                {cell.district}
              </span>
              {cell.isClosed && (
                <span className="text-[9px] font-display font-bold uppercase tracking-[0.2em] bg-[#991b1b] text-[#bbf7d0] px-2 py-0.5 flex items-center gap-1">
                  <Ban className="w-2.5 h-2.5" /> ROAD CLOSED
                </span>
              )}
            </div>
            <h3 className="text-sm font-display font-bold text-[#e0f4ff] mt-1.5 tracking-[0.1em] uppercase">
              {cell.name}
            </h3>
            <p className="text-[9px] font-mono text-[#4a7a9b] mt-0.5 uppercase tracking-wider">
              ZONE ID: {cell.h3Index}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#4a7a9b] hover:text-[#00e676] p-1 border border-transparent hover:border-[#00e676]/40 transition-colors cursor-pointer"
            aria-label="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Stress Metric Exhibit Card */}
        <div className="bg-[#050d1a] border border-[#00e676]/60 p-3.5 flex items-center justify-between relative">
          <div>
            <span className="text-[10px] font-body uppercase tracking-[0.2em] text-[#4a7a9b] flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-[#00e676]" />
              TOTAL ROAD STRESS
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-display font-bold" style={{ color: stressColor }}>
                {cell.calculatedStress}%
              </span>
              <span className="text-[10px] uppercase font-mono text-[#4a7a9b]">
                (Normal: {cell.baseStress}%)
              </span>
            </div>
            <span
              className="inline-block text-[9px] font-display font-bold tracking-[0.2em] uppercase px-2 py-0.5 mt-1 border"
              style={{
                borderColor: stressColor,
                color: stressColor,
                backgroundColor: 'rgba(0,0,0,0.6)'
              }}
            >
              POTHOLE RISK: {cell.potholeRisk.toUpperCase()}
            </span>
          </div>

          {/* Circular Dial */}
          <div className="relative w-14 h-14 flex items-center justify-center">
            <svg className="w-14 h-14 transform -rotate-90">
              <circle
                cx="28"
                cy="28"
                r="22"
                stroke="#0d1f35"
                strokeWidth="3"
                fill="transparent"
              />
              <circle
                cx="28"
                cy="28"
                r="22"
                stroke={stressColor}
                strokeWidth="3"
                strokeDasharray={138}
                strokeDashoffset={138 - (138 * cell.calculatedStress) / 100}
                fill="transparent"
                className="transition-all duration-500"
              />
            </svg>
            <Activity className="w-4 h-4 absolute" style={{ color: stressColor }} />
          </div>
        </div>

        {/* Physics & Telemetry Breakdown Grid in Plain Words */}
        <div className="grid grid-cols-2 gap-2 text-xs uppercase tracking-[0.1em]">
          <div className="bg-[#050d1a] p-2.5 border border-[#00e676]/30">
            <span className="text-[9px] text-[#4a7a9b] flex items-center gap-1">
              <Droplets className="w-3 h-3 text-[#00e676]" /> Water Soak
            </span>
            <span className="text-sm font-display font-bold text-[#e0f4ff] mt-0.5 block">
              {cell.moisturePct}%
            </span>
            <span className="text-[8px] text-[#4a7a9b]">{cell.moisturePct > 60 ? 'Road Softened' : 'Ground Dry'}</span>
          </div>

          <div className="bg-[#050d1a] p-2.5 border border-[#00e676]/30">
            <span className="text-[9px] text-[#4a7a9b] flex items-center gap-1">
              <Truck className="w-3 h-3 text-[#00e676]" /> Heavy Trucks
            </span>
            <span className="text-sm font-display font-bold text-[#e0f4ff] mt-0.5 block">
              {cell.heavyVehiclePct}%
            </span>
            <span className="text-[8px] text-[#4a7a9b]">{cell.trafficVolume} vehicles/hr</span>
          </div>

          <div className="bg-[#050d1a] p-2.5 border border-[#00e676]/30">
            <span className="text-[9px] text-[#4a7a9b] flex items-center gap-1">
              <Activity className="w-3 h-3 text-[#00e676]" /> Road Pressure
            </span>
            <span className="text-sm font-display font-bold text-[#e0f4ff] mt-0.5 block">
              {Math.round(cell.calculatedStress * 8.8 + (cell.moisturePct > 60 ? 220 : 60))} µε
            </span>
            <span className="text-[8px] text-[#4a7a9b]">{isHighRisk ? 'High Cracking' : 'Safe Limits'}</span>
          </div>

          <div className="bg-[#050d1a] p-2.5 border border-[#00e676]/30">
            <span className="text-[9px] text-[#4a7a9b] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-[#00e676]" /> Road Health
            </span>
            <span className="text-sm font-display font-bold text-[#e0f4ff] mt-0.5 block">
              {Math.max(12, 100 - Math.round(cell.calculatedStress * 0.85))} / 100
            </span>
            <span className="text-[8px] text-[#4a7a9b]">Age: {cell.asphaltAgeYears} Years</span>
          </div>
        </div>

        {/* AI Plain English Advice */}
        <div className="bg-[#050d1a] p-3 border border-[#00e676]/40 text-xs">
          <span className="text-[9px] font-display text-[#00e676] font-bold uppercase tracking-[0.25em] block mb-1">
            SMART AI ADVICE:
          </span>
          <p className="text-[#e0f4ff]/80 text-[11px] leading-relaxed tracking-wide">
            {isHighRisk
              ? `Heavy traffic and rainwater are causing severe stress here. Cars should be redirected to alternate roads to prevent potholes from forming.`
              : `This road is in good condition and can safely handle extra traffic diverted from congested streets.`}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1 border-t border-[#00e676]/30">
          <button
            onClick={() => onToggleClosure(cell.h3Index)}
            className={`flex-1 py-2 px-3 text-[10px] font-body font-bold tracking-[0.2em] uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              cell.isClosed
                ? 'bg-[#10B981] hover:bg-[#34D399] text-[#050d1a]'
                : 'bg-[#991b1b] hover:bg-[#B91C1C] text-[#bbf7d0] border border-[#991b1b]'
            }`}
          >
            <Ban className="w-3.5 h-3.5" />
            {cell.isClosed ? 'REOPEN ROAD' : 'SIMULATE CLOSURE'}
          </button>

          {onAskAiAboutCell && (
            <button
              onClick={() => onAskAiAboutCell(cell)}
              className="py-2 px-4 bg-[#0a1628] hover:bg-[#00e676] text-[#00e676] hover:text-[#050d1a] border border-[#00e676] text-[10px] font-body font-bold tracking-[0.2em] uppercase flex items-center gap-1 transition-all cursor-pointer"
              title="Ask AI assistant about this zone"
            >
              <Sparkles className="w-3 h-3" />
              ASK AI
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
