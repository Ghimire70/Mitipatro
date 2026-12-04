import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateJyotishChart } from '../../lib/jyotish/ephemeris.js';
import { getLunarNodePosition } from '../../lib/jyotish/lunarNodeEngine.js';

const birthDetails = {
  birthDateAd: { year: 1996, month: 5, day: 15 },
  birthDateBs: null,
  birthTime: '08:30',
  timeZone: 'Asia/Kathmandu',
  location: { name: 'Kathmandu', latitude: 27.7172, longitude: 85.3240, timezone: 'Asia/Kathmandu' },
};

test('node convention: mean and true nodes are opposite pairs and within expected range', () => {
  const instant = new Date('2026-11-20T06:00:00Z');
  const meanRahu = getLunarNodePosition('lahiri', instant, 'mean', 'rahu');
  const meanKetu = getLunarNodePosition('lahiri', instant, 'mean', 'ketu');
  const trueRahu = getLunarNodePosition('lahiri', instant, 'true', 'rahu');
  const trueKetu = getLunarNodePosition('lahiri', instant, 'true', 'ketu');

  const diff = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  assert.ok(diff(meanRahu.siderealLongitudeDegrees, meanKetu.siderealLongitudeDegrees) > 179.999);
  assert.ok(diff(trueRahu.siderealLongitudeDegrees, trueKetu.siderealLongitudeDegrees) > 179.999);
  // Mean and true node can differ by a few degrees; should usually be < 3 degrees.
  assert.ok(diff(meanRahu.siderealLongitudeDegrees, trueRahu.siderealLongitudeDegrees) < 5);
});

test('calculateJyotishChart respects nodeConvention', () => {
  const mean = calculateJyotishChart(birthDetails, { ayanamshaMode: 'lahiri', referenceNow: new Date('2026-01-01T00:00:00Z'), nodeConvention: 'mean' });
  const tru = calculateJyotishChart(birthDetails, { ayanamshaMode: 'lahiri', referenceNow: new Date('2026-01-01T00:00:00Z'), nodeConvention: 'true' });
  assert.equal(mean.nodeConvention, 'mean');
  assert.equal(tru.nodeConvention, 'true');
  const meanRahu = mean.planets.find((p) => p.graha === 'Rahu');
  const trueRahu = tru.planets.find((p) => p.graha === 'Rahu');
  assert.ok(meanRahu && trueRahu);
  // Not necessarily different on every date, but should be valid degrees.
  assert.ok(meanRahu.siderealLongitudeDegrees >= 0 && meanRahu.siderealLongitudeDegrees < 360);
  assert.ok(trueRahu.siderealLongitudeDegrees >= 0 && trueRahu.siderealLongitudeDegrees < 360);
});
