import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeSmartDetourRoutes as route, predictJunctionCongestion, type RoutingRequestParams } from '../server/routingEngine';
import { chooseRoute } from '../src/utils/routePolicy';

const base: RoutingRequestParams = {
  engine: 'local', start: [73.7, 18.5], end: [73.9, 18.5], congestionThreshold: 1
};

test('empty avoid list returns equal routes without a phantom saving', async () => {
  const {routes: [a,b], avoidedJunctions} = await route(base);
  assert.deepEqual(a.pathCoords, b.pathCoords);
  assert.equal(a.avgStress, b.avgStress);
  assert.equal(a.durationMin, b.durationMin);
  assert.equal(b.fatigueSavedPct, 0);
  assert.equal(b.co2SavedKg, 0);
  assert.equal(b.tag, 'Same ETA');
  assert.equal(a.isRecommended, true);
  assert.equal(b.isRecommended, false);
  assert.equal(avoidedJunctions.length, 0);
});

test('a thin closure between sample points is detected even at threshold 1', async () => {
  const result = await route({...base, avoidDeltaDeg: 0.0001,
    closedPoints: [{lon: 73.743, lat: 18.5, name: 'Test closure'}]});
  const [a,b] = result.routes;
  assert.equal(a.blocked, true);
  assert.equal(b.blocked, false);
  assert.equal(b.isRecommended, true);
  assert.deepEqual(b.avoidedJunctions, ['Test closure']);
  assert.equal(result.avoidedJunctions.length, 1);
  assert.equal(result.geojson.features[1].properties?.isRecommended, 1);
});

test('a closure at the origin leaves neither path recommended', async () => {
  const {routes, avoidedJunctions} = await route({...base, closedPoints: [{lon:73.7, lat:18.5}]});
  assert.ok(routes.every(r => r.blocked && !r.isRecommended));
  assert.equal(avoidedJunctions.length, 0);
});

test('a remote closure is neither crossed nor credited as avoided', async () => {
  const result = await route({...base, closedPoints: [{lon:73.8, lat:18.6}]});
  assert.equal(result.avoidedJunctions.length, 0);
  assert.ok(result.routes.every(r => !r.blocked && !r.zoneCount));
  assert.ok(!result.junctions.some(j => j.avoided));
});

test('rain and traffic increase the modeled congestion at Wakad', () => {
  const score = (rainfallMm: number, trafficMultiplier: number) =>
    predictJunctionCongestion({rainfallMm, trafficMultiplier})[0].congestionScore;
  assert.ok(score(0, 60) < score(0, 100));
  assert.ok(score(0, 100) < score(60, 100));
});

test('provider can return a worse alternative without earning a bonus', async t => {
  const candidate = (distance: number, duration: number) => ({
    distance, duration, geometry: {coordinates: [base.start, base.end]}, legs: []
  });
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    code:'Ok', routes: [candidate(9000,600), candidate(14000,900)]
  }));
  const {routes: [a,b], engineUsed} = await route({...base, engine:'osrm'});
  assert.match(engineUsed, /osrm/);
  assert.equal(b.tag, '5 min slower');
  assert.ok(a.avgStress < b.avgStress && a.isRecommended && !b.isRecommended);
});

test('driver priorities change the choice without changing measurements', () => {
  const fast = Object.freeze({durationMin: 12, distanceKm: 9, avgStress: 70});
  const low = Object.freeze({durationMin: 15, distanceKm: 11, avgStress: 40});
  for (const mode of ['speed','eco','comfort','cargo'] as const) {
    assert.equal(chooseRoute([fast,low], mode), ['speed','eco'].includes(mode) ? fast : low);
    assert.equal(chooseRoute([{...fast,blocked:true},low], mode), low);
    assert.equal(chooseRoute([{...low,blocked:true}], mode), undefined);
  }
});
