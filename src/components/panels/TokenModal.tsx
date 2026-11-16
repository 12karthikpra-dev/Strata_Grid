import React, { useState } from 'react';
import { Radio, X, Check, Globe, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';
import { DecoCorners } from '../common/DecoCorners';

export type BasemapStyleKey = 'openfreemap-dark' | 'openfreemap-positron' | 'openfreemap-liberty' | 'esri-dark';

export const BASEMAP_STYLES: Record<BasemapStyleKey, { name: string; url: string; badge: string; desc: string }> = {
  'openfreemap-dark': {
    name: 'OpenFreeMap Dark',
    url: 'https://tiles.openfreemap.org/styles/dark',
    badge: 'Recommended / 100% Free',
    desc: 'High-contrast dark vector tiles from OpenFreeMap. No API key needed. Fits the StrataGrid neon green & blue-black theme.'
  },
  'openfreemap-positron': {
    name: 'OpenFreeMap Positron',
    url: 'https://tiles.openfreemap.org/styles/positron',
    badge: 'Zero Key / Bright Vector',
    desc: 'Clean light-gray vector tiles for daytime or high-sun presentation clarity.'
  },
  'openfreemap-liberty': {
    name: 'OpenFreeMap Liberty',
    url: 'https://tiles.openfreemap.org/styles/liberty',
    badge: 'Full Topography',
    desc: 'Classic vector cartography with highway networks, parks, and land-use contours.'
  },
  'esri-dark': {
    name: 'ESRI Dark Gray Canvas',
    url: 'esri',
    badge: 'Raster Fallback',
    desc: 'Worldwide dark canvas tiles from Esri ArcGIS server. No key required.'
  }
};

interface TokenModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeStyle?: BasemapStyleKey;
  onSelectStyle?: (styleKey: BasemapStyleKey) => void;
  // Backward compatibility
  activeProvider?: string;
  cartoApiKey?: string;
  onSaveBasemapConfig?: (provider: any, key: string) => void;
}

export const TokenModal: React.FC<TokenModalProps> = ({
  isOpen,
  onClose,
  activeStyle = 'openfreemap-dark',
  onSelectStyle,
  onSaveBasemapConfig
}) => {
  const [selectedKey, setSelectedKey] = useState<BasemapStyleKey>(() => {
    return (localStorage.getItem('stratagrid_basemap_style') as BasemapStyleKey) || activeStyle;
  });

  if (!isOpen) return null;

  const handleApply = () => {
    localStorage.setItem('stratagrid_basemap_style', selectedKey);
    if (onSelectStyle) {
      onSelectStyle(selectedKey);
    }
    if (onSaveBasemapConfig) {
      onSaveBasemapConfig(selectedKey === 'esri-dark' ? 'esri' : 'carto', '');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200 select-none font-body">
      <div className="bg-[#0a1628] border-2 border-[#00e676] w-full max-w-xl p-6 sm:p-7 text-[#e0f4ff] shadow-[0_0_50px_rgba(0,230,118,0.3)] space-y-5 relative">
        <DecoCorners />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#00e676]/40 pb-3.5">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-[#00e676]" />
            <div>
              <h3 className="font-display font-bold text-sm sm:text-base tracking-[0.2em] uppercase text-[#e0f4ff]">
                OPENFREEMAP GEOSPATIAL TILES
              </h3>
              <p className="text-[10px] text-[#4a7a9b] font-mono mt-0.5">
                Powered by <a href="https://openfreemap.org" target="_blank" rel="noreferrer" className="text-[#00e676] hover:underline">openfreemap.org</a> • Zero API Keys
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#4a7a9b] hover:text-[#00e676] p-1.5 transition-colors cursor-pointer"
            aria-label="Close Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* OpenFreeMap Info Banner */}
        <div className="bg-[#050d1a] border border-[#00e676]/40 p-3 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#00e676] shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold text-[#00e676] uppercase tracking-wider block">
              100% Free & Open-Source Vector Tile Infrastructure
            </span>
            <p className="text-[11px] text-[#e0f4ff]/80 mt-0.5 leading-relaxed">
              OpenFreeMap provides free, open-source vector map tiles hosted for everyone with no registration, no tokens, and no usage fees.
            </p>
          </div>
        </div>

        {/* Basemap Selection */}
        <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
          <label className="text-xs font-display uppercase tracking-[0.15em] text-[#00e676] block">
            Choose Basemap Vector Style:
          </label>

          {(Object.keys(BASEMAP_STYLES) as BasemapStyleKey[]).map((key) => {
            const item = BASEMAP_STYLES[key];
            const isSelected = selectedKey === key;

            return (
              <div
                key={key}
                onClick={() => setSelectedKey(key)}
                className={`p-3 border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-[#052e1c]/60 border-[#00e676] shadow-[0_0_15px_rgba(0,230,118,0.25)]'
                    : 'bg-[#050d1a] border-[#00e676]/25 hover:border-[#00e676]/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${isSelected ? 'border-[#00e676] bg-[#00e676]' : 'border-[#4a7a9b]'}`}>
                      {isSelected && <Check className="w-2.5 h-2.5 text-black" />}
                    </span>
                    <span className="font-display font-bold text-xs uppercase tracking-wider text-[#e0f4ff]">
                      {item.name}
                    </span>
                  </div>
                  <span className={`text-[9px] font-display font-bold px-2 py-0.5 uppercase tracking-wider border ${
                    isSelected ? 'bg-[#00e676]/20 text-[#00e676] border-[#00e676]/50' : 'bg-[#050d1a] text-[#4a7a9b] border-[#4a7a9b]/30'
                  }`}>
                    {item.badge}
                  </span>
                </div>
                <p className="text-[11px] text-[#e0f4ff]/70 mt-1 pl-6 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="pt-2 flex items-center justify-between border-t border-[#00e676]/30">
          <a
            href="https://openfreemap.org"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] text-[#00e676] hover:underline flex items-center gap-1 font-mono"
          >
            openfreemap.org
            <ExternalLink className="w-3 h-3" />
          </a>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-display uppercase tracking-wider text-[#4a7a9b] hover:text-[#e0f4ff] border border-transparent hover:border-[#00e676]/30 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              className="deco-btn-solid px-5 py-2 text-xs font-display font-bold uppercase tracking-[0.18em] cursor-pointer"
            >
              Apply Basemap
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
