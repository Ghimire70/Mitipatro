import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyStation, findRetrogradeWindows, findStationsInRange, retrogradeAt } from '../lib/rashifalRetrograde.js';

// Independent source basis for Saturn 2026 direction range (not station-time):
// vedicmarga.com — Saturn retrograde 2026: Jul 27 – Dec 11 in Pisces; direct 11 Dec 2026.
test('classifyStation maps direct->retrograde and retrograde->direct', () => {
  assert.equal(classifyStation(0.01, -0.01), 'direct_to_retrograde');
  assert.equal(classifyStation(-0.01, 0.01), 'retrograde_to_direct');
  assert.equal(classifyStation(0.01, 0.01), null);
});

test('Sun and Moon produce no stations and always direct', () => {
  const start = new Date('2026-01-01T00:00:00Z');
  const end = new Date('2026-12-31T00:00:00Z');
  assert.deepEqual(findStationsInRange(start, end, 'Sun'), []);
  assert.deepEqual(findStationsInRange(start, end, 'Moon'), []);
  assert.equal(retrogradeAt(new Date('2026-09-01T00:00:00Z'), 'Sun'), 'direct');
});

test('Saturn 2026 produces a retrograde window; no invented Sun/Moon stations', () => {
  const start = new Date('2026-01-01T00:00:00Z');
  const end = new Date('2027-01-01T00:00:00Z');
  const windows = findRetrogradeWindows(start, end, 'Saturn');
  assert.ok(windows.length >= 1, `expected Saturn retrograde window, got ${windows.length}`);
  // source range Jul 27 – Dec 11 in Pisces; assert computed window intersects, not exact station time
  const hasRetrogradeSep = retrogradeAt(new Date('2026-09-01T00:00:00Z'), 'Saturn') === 'retrograde';
  const hasDirectDec20 = retrogradeAt(new Date('2026-12-20T00:00:00Z'), 'Saturn') === 'direct';
  assert.ok(hasRetrogradeSep);
  assert.ok(hasDirectDec20);
});
