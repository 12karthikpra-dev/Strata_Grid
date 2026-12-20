export type Preference = 'comfort' | 'speed' | 'eco' | 'cargo';

type Option = {
  durationMin: number;
  distanceKm: number;
  avgStress: number;
  blocked?: boolean;
};

// Preserve input order on ties. A preference changes the ranking, never the ETA.
export function chooseRoute<T extends Option>(routes: T[], preference: Preference): T | undefined {
  const cost = (r: T) => {
    switch (preference) {
      case 'speed': return r.durationMin;
      case 'eco': return r.distanceKm;
      case 'cargo': return r.avgStress;
      case 'comfort': return r.durationMin + r.avgStress / 5;
    }
  };
  return routes.reduce<T | undefined>((best, route) =>
    !route.blocked && (!best || cost(route) < cost(best)) ? route : best, undefined);
}
