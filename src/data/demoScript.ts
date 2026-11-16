import { DemoScenarioStep } from '../types';

export const DEMO_SCENARIO_STEPS: DemoScenarioStep[] = [
  {
    id: 1,
    phase: 'PHASE 1 / 6',
    title: 'Normal Morning Traffic',
    caption:
      'Light morning drizzle and everyday rush hour traffic. 320 smart grid zones track road conditions across the city in real time.',
    rainfallMm: 15,
    trafficMultiplier: 100,
    camera: {
      center: [73.8050, 18.5650],
      zoom: 12.2,
      pitch: 48,
      bearing: -15
    },
    activeRouteId: 'route-hinjewadi-selfish',
    corridor: 'hinjewadi_shivajinagar',
    timeOfDay: 'morning',
    systemLog: '[SYSTEM READY] 320 city zones connected. Normal morning flow across Pune roads.',
    bannerType: 'neutral',
    bannerHeadline: 'CITY SENSORS ACTIVE — PUNE SMART GRID',
    bannerDetail: 'Smart sensors monitor weather, traffic volume, and road health across all 320 city zones in real time.',
    metrics: {
      strainPct: 34,
      conditionText: 'Normal & Healthy',
      commuteMin: 38,
      impactSavings: 'Road Health: 100%',
      statusColor: 'emerald'
    },
    chokepoints: [
      {
        id: 'cp-wakad-1',
        name: 'Wakad Bridge',
        coords: [73.7663, 18.5987],
        strain: 34,
        status: 'nominal',
        label: 'WAKAD BRIDGE',
        sublabel: 'Traffic: Normal (34% Road Load)'
      }
    ]
  },
  {
    id: 2,
    phase: 'PHASE 2 / 6',
    title: 'Heavy Rain Hits the City',
    caption:
      'A sudden downpour dumps 75mm/h of rain over Hinjewadi and Wakad. Water soaks deep into the roadbed, making the asphalt soft and fragile.',
    rainfallMm: 75,
    trafficMultiplier: 115,
    camera: {
      center: [73.7620, 18.5950],
      zoom: 13.6,
      pitch: 58,
      bearing: 30
    },
    activeRouteId: 'route-hinjewadi-selfish',
    corridor: 'hinjewadi_shivajinagar',
    timeOfDay: 'monsoon_noon',
    systemLog: '[RAIN WARNING] Heavy rain detected: 75mm/h. Rainwater is softening the road surface.',
    bannerType: 'problem',
    bannerHeadline: '⚠️ HEAVY RAIN ALERT: ROADS GETTING SOFT',
    bannerDetail: 'Rainwater makes roads 40% weaker. Driving heavy vehicles on soaked roads will quickly crack the asphalt and create potholes.',
    metrics: {
      strainPct: 68,
      conditionText: 'Wet & Weakened',
      commuteMin: 44,
      impactSavings: 'Rain Warning Active',
      statusColor: 'gold'
    },
    chokepoints: [
      {
        id: 'cp-wakad-2',
        name: 'Wakad Main Road',
        coords: [73.7663, 18.5987],
        strain: 68,
        status: 'critical',
        label: 'WAKAD MAIN ROAD',
        sublabel: 'Road Soaked | Asphalt Softened'
      }
    ]
  },
  {
    id: 3,
    phase: 'PHASE 3 / 6',
    title: 'Normal GPS Causes Traffic Jams & Potholes',
    caption:
      'Standard navigation apps blindly send 5,800 cars down the exact same bridge shortcut. The road cannot bear this weight, leading to massive traffic jams and deep potholes.',
    rainfallMm: 85,
    trafficMultiplier: 145,
    camera: {
      center: [73.7680, 18.5980],
      zoom: 14.6,
      pitch: 64,
      bearing: 45
    },
    activeRouteId: 'route-hinjewadi-selfish',
    corridor: 'hinjewadi_shivajinagar',
    timeOfDay: 'monsoon_noon',
    systemLog: '[TRAFFIC OVERLOAD] 5,800 cars funneled to Wakad shortcut. Dangerous road stress detected.',
    bannerType: 'problem',
    bannerHeadline: '🚨 THE SHORTCUT TRAP (STANDARD GPS FLAW)',
    bannerDetail: 'Every regular navigation app tells thousands of drivers to take the same narrow bridge at once. The excessive weight crushes the wet road, creating deep potholes.',
    metrics: {
      strainPct: 94,
      conditionText: 'DANGER: Pothole Risk (94%)',
      commuteMin: 54,
      impactSavings: '-$45,000 Pothole Damage',
      statusColor: 'red'
    },
    chokepoints: [
      {
        id: 'cp-wakad-3',
        name: 'Wakad Bridge: Traffic Jam',
        coords: [73.7663, 18.5987],
        strain: 94,
        status: 'critical',
        label: 'WAKAD BRIDGE: TRAFFIC JAM',
        sublabel: '5,800 Cars Trapped | Pothole Danger'
      }
    ]
  },
  {
    id: 4,
    phase: 'PHASE 4 / 6',
    title: 'Smart AI Balances the Traffic',
    caption:
      'StrataGrid AI takes action: it smoothly directs 45% of cars onto the stronger Pashan Bypass. Drivers avoid the huge bottleneck and stop the road from breaking down.',
    rainfallMm: 85,
    trafficMultiplier: 140,
    camera: {
      center: [73.7820, 18.5580],
      zoom: 13.4,
      pitch: 56,
      bearing: -30
    },
    activeRouteId: 'route-hinjewadi-cooperative',
    corridor: 'hinjewadi_shivajinagar',
    timeOfDay: 'monsoon_noon',
    systemLog: '[AI BALANCING] Traffic split evenly onto Pashan Bypass. Wakad bridge stress dropped from 94% to 44%.',
    bannerType: 'solution',
    bannerHeadline: '✨ SMART AI BALANCES THE ROADS',
    bannerDetail: 'AI detects road stress in real time and splits traffic between two good routes. Drivers move smoothly, and road wear drops by 62%!',
    metrics: {
      strainPct: 44,
      conditionText: 'Safe & Balanced Flow',
      commuteMin: 38,
      impactSavings: '-62% Road Wear (-4 mins)',
      statusColor: 'gold'
    },
    chokepoints: [
      {
        id: 'cp-wakad-4',
        name: 'Wakad Bridge: Traffic Cleared',
        coords: [73.7663, 18.5987],
        strain: 44,
        status: 'mitigated',
        label: 'WAKAD BRIDGE: CLEARED',
        sublabel: 'Stress cut in half: 94% -> 44%'
      },
      {
        id: 'cp-pashan-4',
        name: 'Pashan Bypass',
        coords: [73.7820, 18.5420],
        strain: 32,
        status: 'nominal',
        label: 'PASHAN BYPASS',
        sublabel: 'Smooth AI Alternate Route'
      }
    ]
  },
  {
    id: 5,
    phase: 'PHASE 5 / 6',
    title: 'Heavy Trucks Kept Away from Neighborhoods',
    caption:
      'Giant 50-ton cargo trucks trying to cut through residential streets near PCCOE campus are redirected onto the wide Spine Road highway built for them.',
    rainfallMm: 35,
    trafficMultiplier: 120,
    camera: {
      center: [73.7850, 18.6520],
      zoom: 13.2,
      pitch: 54,
      bearing: 20
    },
    activeRouteId: 'route-pcmc-cooperative',
    corridor: 'pcmc_freight',
    timeOfDay: 'evening_rush',
    systemLog: '[TRUCK REROUTE] 50-ton heavy trucks kept on expressways, protecting residential campus streets.',
    bannerType: 'solution',
    bannerHeadline: '🚛 TRUCK REROUTE: HOMES & CAMPUS PROTECTED',
    bannerDetail: 'Huge 50-ton freight trucks are guided away from small neighborhood streets and sent along the 6-lane Spine Road highway.',
    metrics: {
      strainPct: 36,
      conditionText: 'Neighborhood Protected',
      commuteMin: 48,
      impactSavings: 'Zero Pothole Damage',
      statusColor: 'gold'
    },
    chokepoints: [
      {
        id: 'cp-pccoe-5',
        name: 'PCCOE Campus Sector',
        coords: [73.7615, 18.6517],
        strain: 36,
        status: 'restricted',
        label: 'PCCOE CAMPUS SECTOR',
        sublabel: '50-Ton Trucks Kept on Highway'
      },
      {
        id: 'cp-spine-5',
        name: 'Spine Road Highway',
        coords: [73.7850, 18.6650],
        strain: 48,
        status: 'nominal',
        label: 'SPINE ROAD HIGHWAY',
        sublabel: 'Designated Truck Corridor'
      }
    ]
  },
  {
    id: 6,
    phase: 'PHASE 6 / 6',
    title: 'A Win for Drivers and the City',
    caption:
      'Complete city balance: drivers get to work 4.2 minutes faster, traffic flows freely, and the city saves $2.4 million in annual pothole repairs.',
    rainfallMm: 20,
    trafficMultiplier: 100,
    camera: {
      center: [73.8150, 18.5600],
      zoom: 12.0,
      pitch: 58,
      bearing: -20
    },
    activeRouteId: 'route-hinjewadi-cooperative',
    corridor: 'hinjewadi_shivajinagar',
    timeOfDay: 'night',
    systemLog: '[CITY EQUILIBRIUM] All 320 city zones flowing smoothly. Annual pothole repair savings: $2.4M.',
    bannerType: 'neutral',
    bannerHeadline: '🏆 CITY-WIDE BALANCE: EVERYONE WINS',
    bannerDetail: 'Drivers save time on every trip, roads stay smooth and pothole-free, and Pune saves $2.4M every year on emergency road repaving.',
    metrics: {
      strainPct: 28,
      conditionText: 'Healthy & Smooth Roads',
      commuteMin: 36,
      impactSavings: '$2.4M Saved / Year',
      statusColor: 'emerald'
    },
    chokepoints: [
      {
        id: 'cp-pune-6',
        name: 'Pune City Grid',
        coords: [73.8567, 18.5204],
        strain: 28,
        status: 'nominal',
        label: 'PUNE CITY GRID',
        sublabel: 'Flowing Smoothly & Protected'
      }
    ]
  }
];
