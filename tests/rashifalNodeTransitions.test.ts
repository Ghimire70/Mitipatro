import test from 'node:test';
import assert from 'node:assert/strict';
import { findLunarNodeTransitions } from '../lib/rashifalNodeTransitions.js';
import { monthlyPeriod } from '../lib/rashifalPeriod.js';
import { getLunarNodes, getKetu } from '../lib/astronomy/lunarNodes.js';

// Source basis: lib/astronomy/lunarNodes mean-node; vedicmarga.com Rahu→Capricorn/Ketu→Cancer 5 Dec 2026.
test('mean-node Rahu/Ketu remain opposite; no true-node claim', () => {
  const t = new Date('2026-12-05T06:15:00Z');
  const r = getLunarNodes('lahiri', t); const k = getKetu('lahiri', t);
  assert.equal(r.node, 'rahu'); assert.equal(k.node, 'ketu');
  assert.ok(Math.abs(((r.rahuSiderealDegrees + 180) % 360 + 360) % 360 - k.ketuSiderealDegrees) < 1e-9);
});

test('findLunarNodeTransitions returns mean-node events only; no invented dates', () => {
  const period = monthlyPeriod(2083, 8); // Mangsir 2083 BS (AD Nov–Dec 2026)
  const events = findLunarNodeTransitions(period, 'Rahu', 0);
  // Structure only; not claiming external station completeness.
  for (const e of events) {
    assert.equal(e.body, 'Rahu');
    assert.equal(e.convention, 'mean-node');
    assert.equal(e.direction, 'retrograde');
    assert.ok(e.utcIso >= period.startUtc.toISOString());
    assert.ok(e.utcIso <= period.endUtc.toISOString());
    assert.ok(e.houseFromRashi >= 1 && e.houseFromRashi <= 12);
  }
});
