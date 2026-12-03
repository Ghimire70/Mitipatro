import test from 'node:test';
import assert from 'node:assert/strict';
import { monthlyPeriod, yearlyPeriod, bsMonthDays, isSupportedBsYear, BS_MIN_YEAR, BS_MAX_YEAR } from '../lib/rashifalPeriod.js';
import { houseFromRashi } from '../lib/rashifalTransit.js';

test('monthlyPeriod Kartik 2083 uses existing BS conversion and correct NPT boundaries', () => {
  const p = monthlyPeriod(2083, 7);
  assert.equal(p.bsStart.day, 1);
  assert.equal(p.bsEnd.day, bsMonthDays(2083, 7));
  // From existing bsToAd usage in lib/rashifal.ts sample (Kartik 2083 = 2026-10-18..2026-11-16 AD)
  assert.deepEqual(p.adStart, { year: 2026, month: 10, day: 18 });
  assert.deepEqual(p.adEnd, { year: 2026, month: 11, day: 16 });
  assert.ok(p.startUtc < p.endUtc);
});

test('yearlyPeriod Baisakh..Chaitra BS year', () => {
  const p = yearlyPeriod(2083);
  assert.deepEqual(p.bsStart, { year: 2083, month: 1, day: 1 });
  assert.equal(p.bsEnd.month, 12);
  assert.ok(p.startUtc < p.endUtc);
});

test('unsupported BS years rejected', () => {
  assert.throws(() => monthlyPeriod(BS_MIN_YEAR - 1, 1));
  assert.throws(() => yearlyPeriod(BS_MAX_YEAR + 1));
  assert.equal(isSupportedBsYear(BS_MIN_YEAR), true);
  assert.equal(isSupportedBsYear(BS_MAX_YEAR), true);
  assert.equal(isSupportedBsYear(1999), false);
});

test('houseFromRashi is 1..12 from selected rashi', () => {
  assert.equal(houseFromRashi(0, 0), 1); // Mesha from Mesha
  assert.equal(houseFromRashi(0, 11), 12);
  assert.equal(houseFromRashi(0, 1), 2);
  assert.equal(houseFromRashi(11, 0), 2); // Mesha 2nd from Meen
});
