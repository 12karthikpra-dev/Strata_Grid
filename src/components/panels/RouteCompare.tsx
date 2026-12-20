import React, { useState } from 'react';
import { Clock, Navigation, AlertOctagon, ShieldCheck, ChevronDown, ChevronUp, X } from 'lucide-react';
import { GeoRouteOption } from '../../types';
import { DecoCorners } from '../common/DecoCorners';

interface RouteCompareProps {
  routes: GeoRouteOption[];
  activeRouteId: string;
  onSelectRoute: (routeId: string) => void;
  onStartNavigation?: (routeId: string) => void;
  corridorName: string;
  isDocked?: boolean;
  onClose?: () => void;
}

export const RouteCompare: React.FC<RouteCompareProps> = ({
  routes,
  activeRouteId,
  onSelectRoute,
  onStartNavigation,
  corridorName,
  isDocked = false,
  onClose
}) => {
  const [isMinimized, setIsMinimized] = useState(false);

  if (routes.length === 0) return null;

  const activeRoute = routes.find(r => r.id === activeRouteId) || routes[0];

  const wrapperClass = isDocked
    ? 'w-full pointer-events-auto select-none font-body transition-all duration-300'
    : 'absolute bottom-6 left-1/2 -translate-x-1/2 z-20 w-[95%] max-w-3xl pointer-events-auto select-none font-body transition-all duration-300';

  return (
    <div className={wrapperClass}>
      <div className="bg-[#0a1628]/95 backdrop-blur-md border border-[#00e676] p-3.5 sm:p-4 shadow-[0_0_35px_rgba(0,0,0,0.9)] text-[#e0f4ff] relative">
        <DecoCorners />

        {/* Header Bar */}
        <div className={`flex items-center justify-between ${isMinimized && !isDocked ? '' : 'border-b border-[#00e676]/30 pb-2.5 mb-3'}`}>
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-[#00e676]" />
            <span className="text-xs font-display font-bold uppercase tracking-[0.2em] text-[#e0f4ff]">
              PARETO ROUTING • {corridorName}
            </span>
            {isMinimized && !isDocked && activeRoute && (
              <span className={`text-[10px] font-mono px-2 py-0.5 border ml-2 ${
                activeRoute.type === 'cooperative' ? 'text-[#00e676] border-[#00e676] bg-[#050d1a]' : 'text-rose-400 border-rose-600 bg-[#050d1a]'
              }`}>
                ACTIVE: {activeRoute.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isDocked && (
              <span className="text-[9px] font-body uppercase tracking-[0.25em] text-[#4a7a9b] hidden lg:inline">
                SELFISH VS. COOPERATIVE
              </span>
            )}

            {isDocked && onClose ? (
              <button
                onClick={onClose}
                className="p-1 text-[#4a7a9b] hover:text-[#00e676] transition-colors cursor-pointer"
                title="Minimize panel"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="px-2 py-1 bg-[#050d1a] hover:bg-[#0d1f35] text-[#00e676] border border-[#00e676]/40 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                title={isMinimized ? 'Expand Comparison' : 'Minimize Panel'}
              >
                <span>{isMinimized ? 'EXPAND' : 'MINIMIZE'}</span>
                {isMinimized ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}
          </div>
        </div>

        {/* Route Cards Grid - Hidden when minimized in standalone mode */}
        {(!isMinimized || isDocked) && (
          <div className={`grid ${isDocked ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-3 animate-in fade-in duration-200`}>
            {routes.map((route) => {
              const isSelected = route.id === activeRouteId;
              const isCooperative = route.type === 'cooperative';

              return (
                <div
                  key={route.id}
                  onClick={() => onSelectRoute(route.id)}
                  className={`p-3.5 border transition-all cursor-pointer relative ${
                    isSelected
                      ? isCooperative
                        ? 'bg-[#050d1a] border-2 border-[#00e676] shadow-[0_0_20px_rgba(0,230,118,0.3)]'
                        : 'bg-[#050d1a] border-2 border-[#991b1b] shadow-[0_0_20px_rgba(153,27,27,0.3)]'
                      : 'bg-[#050d1a]/70 border border-[#00e676]/30 hover:border-[#00e676]/70'
                  }`}
                >
                  <DecoCorners />

                  {/* Header Tag & Route Name */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[9px] font-display font-bold px-2 py-0.5 uppercase tracking-[0.2em] border ${
                          isCooperative
                            ? 'bg-[#0a1628] text-[#00e676] border-[#00e676]'
                            : 'bg-[#0a1628] text-[#bbf7d0] border-[#991b1b]'
                        }`}
                      >
                        {isCooperative ? <ShieldCheck className="w-3 h-3 text-[#00e676]" /> : <AlertOctagon className="w-3 h-3 text-[#991b1b]" />}
                        {route.tag}
                      </span>
                      <h4 className="text-xs font-display font-bold text-[#bbf7d0] mt-2 tracking-[0.1em] uppercase">
                        {route.name}
                      </h4>
                    </div>
                    {isSelected && (
                      <span className="text-[9px] font-display font-bold px-2 py-0.5 bg-[#00e676] text-[#050d1a] uppercase tracking-wider">
                        ACTIVE
                      </span>
                    )}
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-[#00e676]/20 text-xs uppercase tracking-wider">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#00e676]" />
                      <div>
                        <span className="font-display font-bold text-[#bbf7d0]">{route.durationMin} MIN</span>
                        <span className="text-[8px] text-[#4a7a9b] block font-mono">{route.distanceKm} KM</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[8px] text-[#4a7a9b] block">ROAD STRESS</span>
                      <span
                        className={`font-display font-bold ${
                          route.avgStress >= 70 ? 'text-[#991b1b]' : 'text-[#00e676]'
                        }`}
                      >
                        {route.avgStress}/100
                      </span>
                    </div>

                    <div>
                      <span className="text-[8px] text-[#4a7a9b] block">IMPACT</span>
                      <span
                        className={`text-[9px] font-display font-bold leading-none ${
                          isCooperative ? 'text-[#00e676]' : 'text-[#991b1b]'
                        }`}
                      >
                        {route.blocked ? 'CLOSURE' : route.isRecommended ? 'PREFERRED' : 'SIMULATED'}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-[10px] font-body text-[#4a7a9b] mt-2 leading-relaxed line-clamp-2 tracking-wide">
                    {route.description}
                  </p>

                  {onStartNavigation && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartNavigation(route.id);
                      }}
                      className={`mt-2.5 w-full py-1.5 font-display font-bold text-[10px] uppercase tracking-[0.18em] flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        isCooperative
                          ? 'bg-[#00e676] text-[#050d1a] hover:bg-[#bbf7d0]'
                          : 'bg-rose-600 text-white hover:bg-rose-500'
                      }`}
                    >
                      <Navigation className="w-3 h-3" />
                      <span>START ROUTE</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
