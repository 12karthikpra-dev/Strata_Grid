import { computeSmartDetourRoutes } from '../server/routingEngine';

const rows = [];
for (const rain of [0, 20, 60]) {
  for (const traffic of [60, 100, 160]) {
    const { routes: [a, b], avoidedJunctions } = await computeSmartDetourRoutes({
      start: [73.7389, 18.5913], end: [73.8446, 18.5314],
      rainfallMm: rain, trafficMultiplier: traffic, engine: 'local'
    });
    rows.push({ rain, traffic, directMin: a.durationMin, alternativeMin: b.durationMin,
      directScore: a.avgStress, alternativeScore: b.avgStress, avoided: avoidedJunctions.length,
      choice: b.isRecommended ? 'alternative' : a.isRecommended ? 'original' : 'blocked' });
  }
}
console.table(rows);
