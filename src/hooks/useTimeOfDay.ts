import type { Map as MapLibreMap } from 'maplibre-gl';

export type TimeOfDay = 'morning' | 'monsoon_noon' | 'evening_rush' | 'night';

export function applyMapboxAtmosphere(map: MapLibreMap | null, _time: TimeOfDay) {
  if (!map || !map.isStyleLoaded()) return;

  try {
    // Always maintain crisp daylight light-mode atmosphere
    if (typeof (map as any).setFog === 'function') {
      (map as any).setFog({
        range: [1.5, 14.0],
        color: '#f0f9ff',
        'horizon-blend': 0.15,
        'high-color': '#e0f2fe',
        'space-color': '#dbeafe',
        'star-intensity': 0.0
      });
    }
  } catch (err) {
    console.debug('Atmosphere fog set error (safe to ignore):', err);
  }
}
