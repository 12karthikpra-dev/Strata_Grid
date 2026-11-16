// Live Weather & Road Condition Intelligence Service for Pune Metro
// Ingests real-time atmospheric data from Open-Meteo (100% Free, Zero API Keys)

export interface LiveWeatherData {
  temperatureC: number;
  humidityPct: number;
  rainRateMm: number;
  windSpeedKmh: number;
  weatherCode: number;
  conditionDescription: string;
  subgradeMoisturePct: number;
  pavementSofteningIndex: number; // 0 (dry, rock solid) to 1.0 (waterlogged subgrade)
  isLiveFeed: boolean;
  lastUpdated: string;
}

export interface RoadNewsBulletin {
  id: string;
  timestamp: string;
  source: string;
  category: 'weather' | 'pothole' | 'freight' | 'traffic';
  headline: string;
  impactLevel: 'low' | 'moderate' | 'critical';
  recommendedAction: string;
}

export const WEATHER_CODE_DESCRIPTIONS: Record<number, string> = {
  0: 'Clear Sky / Dry Asphalt',
  1: 'Mainly Clear / Stable Subgrade',
  2: 'Partly Cloudy / Normal Conditions',
  3: 'Overcast / High Humidity',
  45: 'Foggy / Reduced Visibility',
  51: 'Light Drizzle / Surface Wetting',
  53: 'Moderate Drizzle / Asphalt Softening',
  55: 'Heavy Drizzle / Micro-Ponding',
  61: 'Slight Rain / Moisture Infiltration',
  63: 'Moderate Rain / Subgrade Saturation',
  65: 'Heavy Rain / Elevated Pothole Risk',
  80: 'Rain Showers / Waterlogging Hazard',
  81: 'Intense Rain Showers / Soil Softened',
  82: 'Violent Cloudburst / Critical Void Risk',
  95: 'Thunderstorm / Severe Flood Watch'
};

// Fetch live weather from Open-Meteo for Pune coordinates
export async function fetchLivePuneWeather(): Promise<LiveWeatherData> {
  const lat = 18.5204;
  const lon = 73.8567;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const current = data.current || {};

    const temp = Math.round(current.temperature_2m ?? 28);
    const humidity = Math.round(current.relative_humidity_2m ?? 45);
    const rain = Math.max(0, current.rain ?? current.precipitation ?? 0);
    const wind = Math.round(current.wind_speed_10m ?? 8);
    const code = current.weather_code ?? 0;

    // Subgrade moisture calculation based on rain and humidity
    const moisture = Math.min(100, Math.round(humidity * 0.4 + rain * 4.5 + 15));
    const softening = Math.min(1.0, (moisture / 100) * (rain > 10 ? 1.4 : 1.0));

    return {
      temperatureC: temp,
      humidityPct: humidity,
      rainRateMm: rain,
      windSpeedKmh: wind,
      weatherCode: code,
      conditionDescription: WEATHER_CODE_DESCRIPTIONS[code] || 'Normal Pune Atmosphere',
      subgradeMoisturePct: moisture,
      pavementSofteningIndex: Number(softening.toFixed(2)),
      isLiveFeed: true,
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  } catch (err) {
    console.warn('Live weather fetch failed, using realistic fallback:', err);
    // Reliable offline/fallback estimate for Pune
    return {
      temperatureC: 29,
      humidityPct: 40,
      rainRateMm: 0,
      windSpeedKmh: 9,
      weatherCode: 0,
      conditionDescription: 'Clear Sky / Dry Asphalt (Baseline)',
      subgradeMoisturePct: 32,
      pavementSofteningIndex: 0.25,
      isLiveFeed: false,
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }
}

// Preset weather and seasonal road environments
export function getPresetWeather(preset: 'monsoon' | 'summer' | 'rush_hour' | 'clear'): LiveWeatherData {
  switch (preset) {
    case 'monsoon':
      return {
      temperatureC: 24,
      humidityPct: 92,
      rainRateMm: 80,
      windSpeedKmh: 24,
      weatherCode: 82,
      conditionDescription: 'Severe Monsoon Cloudburst (Waterlogged Subgrade)',
      subgradeMoisturePct: 88,
      pavementSofteningIndex: 0.88,
      isLiveFeed: false,
      lastUpdated: 'Preset: Monsoon'
    };
    case 'summer':
      return {
      temperatureC: 41,
      humidityPct: 18,
      rainRateMm: 0,
      windSpeedKmh: 14,
      weatherCode: 0,
      conditionDescription: 'Summer Heatwave (Asphalt Softening / Rutting Risk)',
      subgradeMoisturePct: 15,
      pavementSofteningIndex: 0.35,
      isLiveFeed: false,
      lastUpdated: 'Preset: Summer'
    };
    case 'rush_hour':
      return {
      temperatureC: 31,
      humidityPct: 42,
      rainRateMm: 12,
      windSpeedKmh: 10,
      weatherCode: 53,
      conditionDescription: 'Evening Peak Commute (Moderate Infiltration)',
      subgradeMoisturePct: 52,
      pavementSofteningIndex: 0.52,
      isLiveFeed: false,
      lastUpdated: 'Preset: Rush Hour'
    };
    case 'clear':
    default:
      return {
      temperatureC: 28,
      humidityPct: 35,
      rainRateMm: 0,
      windSpeedKmh: 8,
      weatherCode: 0,
      conditionDescription: 'Clear Sky / Dry Asphalt (Baseline)',
      subgradeMoisturePct: 28,
      pavementSofteningIndex: 0.2,
      isLiveFeed: false,
      lastUpdated: 'Preset: Clear'
    };
  }
}

// Generate contextual road condition bulletins based on weather & traffic
export function generateRoadBulletins(weather: LiveWeatherData, trafficMultiplier: number): RoadNewsBulletin[] {
  const bulletins: RoadNewsBulletin[] = [];
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (weather.rainRateMm > 40) {
    bulletins.push({
      id: 'b-rain-crit',
      timestamp: time,
      source: 'PUNE METRO WEATHER RADAR',
      category: 'weather',
      headline: `Heavy Downpour Alert: ${weather.rainRateMm}mm/h precipitation across Hinjewadi & Wakad`,
      impactLevel: 'critical',
      recommendedAction: 'Asphalt soft. Diverting 45% traffic to reinforced Pashan Bypass.'
    });
    bulletins.push({
      id: 'b-pothole-risk',
      timestamp: time,
      source: 'MUNICIPAL PAVEMENT SENSORS',
      category: 'pothole',
      headline: 'Subgrade moisture at 88%. Wakad Viaduct vulnerable to acute pothole blowouts',
      impactLevel: 'critical',
      recommendedAction: 'Restrict heavy multi-axle freight from narrow bridge links.'
    });
  } else if (weather.rainRateMm > 10) {
    bulletins.push({
      id: 'b-rain-mod',
      timestamp: time,
      source: 'METEOROLOGY TELEMETRY',
      category: 'weather',
      headline: `Moderate rain (${weather.rainRateMm}mm/h). Road friction reduced by 22%`,
      impactLevel: 'moderate',
      recommendedAction: 'Speed limits throttled to 40 km/h on urban overpasses.'
    });
  } else {
    bulletins.push({
      id: 'b-clear-flow',
      timestamp: time,
      source: 'PUNE TRAFFIC POLICE CONTROL',
      category: 'traffic',
      headline: 'Dry asphalt conditions across Pune Metropolitan Highway network',
      impactLevel: 'low',
      recommendedAction: 'Normal baseline Pareto routing active across all 320 H3 sectors.'
    });
  }

  if (trafficMultiplier > 125) {
    bulletins.push({
      id: 'b-freight-chokepoint',
      timestamp: time,
      source: 'PCMC FREIGHT DISPATCH',
      category: 'freight',
      headline: 'Heavy Freight Surge: Class 8 container trucks entering from Chinchwad MIDC',
      impactLevel: 'moderate',
      recommendedAction: 'Enforcing mandatory geofence bypass via 6-lane Spine Road.'
    });
  }

  return bulletins;
}
