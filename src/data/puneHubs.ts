// Key Geographical & Economic Hubs across Pune Metropolitan Region

export interface PuneHub {
  id: string;
  name: string;
  area: string;
  district: string;
  coords: [number, number]; // [lng, lat]
  category: 'it_tech' | 'industrial' | 'commercial' | 'transit' | 'educational';
  tag: string;
}

export const PUNE_HUBS: PuneHub[] = [
  {
    id: 'hinjewadi',
    name: 'Hinjewadi IT Park',
    area: 'Phase 1-3 Tech Corridor',
    district: 'Western IT Zone',
    coords: [73.7389, 18.5913],
    category: 'it_tech',
    tag: 'Rajiv Gandhi Infotech Hub'
  },
  {
    id: 'wakad',
    name: 'Wakad / Dange Chowk',
    area: 'Wakad Highway Junction',
    district: 'Pimpri-Chinchwad Link',
    coords: [73.7663, 18.5987],
    category: 'transit',
    tag: 'Major Arterial Chokepoint'
  },
  {
    id: 'baner',
    name: 'Baner / Balewadi',
    area: 'Balewadi High Street',
    district: 'North-West Tech Belt',
    coords: [73.7850, 18.5600],
    category: 'commercial',
    tag: 'Smart City Residential Hub'
  },
  {
    id: 'aundh',
    name: 'Aundh / Parihar Chowk',
    area: 'University Approach Road',
    district: 'Central West',
    coords: [73.8010, 18.5750],
    category: 'commercial',
    tag: 'Dense Urban Corridor'
  },
  {
    id: 'shivajinagar',
    name: 'Shivajinagar Central',
    area: 'Sancheti / Pune Metro Stn',
    district: 'Downtown Core',
    coords: [73.8446, 18.5314],
    category: 'transit',
    tag: 'Central Civic & Transit Node'
  },
  {
    id: 'kothrud',
    name: 'Kothrud / Karve Road',
    area: 'Paud Road / Chandani Chowk',
    district: 'South-West Hub',
    coords: [73.8180, 18.5074],
    category: 'commercial',
    tag: 'High-Density Commuter Hub'
  },
  {
    id: 'swargate',
    name: 'Swargate Bus Terminal',
    area: 'Jedhe Chowk / Shivaji Rd',
    district: 'South Pune Core',
    coords: [73.8580, 18.5018],
    category: 'transit',
    tag: 'State Transport Terminal'
  },
  {
    id: 'hadapsar',
    name: 'Hadapsar / Magarpatta',
    area: 'Magarpatta Cybercity',
    district: 'East IT & Logistics',
    coords: [73.9260, 18.5089],
    category: 'it_tech',
    tag: 'Cybercity IT Campus'
  },
  {
    id: 'kharadi',
    name: 'Kharadi / EON Free Zone',
    area: 'EON IT Park / World Trade',
    district: 'Eastern Tech Hub',
    coords: [73.9520, 18.5520],
    category: 'it_tech',
    tag: 'SEZ Special Economic Zone'
  },
  {
    id: 'vimannagar',
    name: 'Viman Nagar / Airport',
    area: 'Pune International Airport',
    district: 'North-East Airport Zone',
    coords: [73.9140, 18.5679],
    category: 'transit',
    tag: 'Aviation & Hospitality Corridor'
  },
  {
    id: 'pccoe',
    name: 'PCCOE Akurdi Campus',
    area: 'Sector 26 / Pradhikaran',
    district: 'PCMC Educational Belt',
    coords: [73.7615, 18.6517],
    category: 'educational',
    tag: 'Engineering Campus Sector'
  },
  {
    id: 'pimpri',
    name: 'Pimpri MIDC Industrial',
    area: 'Tata Motors / Grade Separator',
    district: 'Automotive & Freight Hub',
    coords: [73.8070, 18.6250],
    category: 'industrial',
    tag: 'Heavy Vehicle Manufacturing'
  },
  {
    id: 'bhosari',
    name: 'Bhosari Industrial Hub',
    area: 'MIDC Telco Road / Spine Rd',
    district: 'Northern Freight Spine',
    coords: [73.8450, 18.6300],
    category: 'industrial',
    tag: 'Heavy Engineering Logistics'
  },
  {
    id: 'katraj',
    name: 'Katraj / NH48 Highway',
    area: 'Katraj Ghat / Wonderbiz',
    district: 'Southern Gateway',
    coords: [73.8550, 18.4550],
    category: 'transit',
    tag: 'Mumbai-Bangalore Expressway'
  },
  {
    id: 'yerawada',
    name: 'Yerawada / Bund Garden',
    area: 'Commerzone / Ahmednagar Rd',
    district: 'North Central Hub',
    coords: [73.8820, 18.5520],
    category: 'commercial',
    tag: 'River Crossing Tech Node'
  }
];

export function getHubById(id: string): PuneHub {
  return PUNE_HUBS.find((h) => h.id === id) || PUNE_HUBS[0];
}
