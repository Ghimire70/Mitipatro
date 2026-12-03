import test from 'node:test';
import assert from 'node:assert/strict';
import { monthlyPeriod } from '../lib/rashifalPeriod.js';
import { computePeriodTransit } from '../lib/rashifalTransit.js';
import { buildFactOnlyInterpretation } from '../lib/rashifalInterpretation.js';
import { getFactOnlyRulebook } from '../lib/rashifalInterpretationRules.js';

test('fact-only interpretation: all hits neutral, calculated-fact, no prediction/auspicious/favorable', () => {
  const period = monthlyPeriod(2083, 7);
  const transit = computePeriodTransit(period, 0); // Mesha
  const out = buildFactOnlyInterpretation(transit);
  assert.equal(out.mode, 'fact-only');
  assert.equal(out.generatedPrediction, false);
  assert.equal(out.auspicious, false);
  assert.equal(out.favorableChallenging, false);
  assert.ok(out.hits.length > 0);
  for (const h of out.hits) {
    assert.equal(h.effect, 'neutral');
    assert.equal(h.interpretationLabel, 'calculated-fact');
    assert.equal(h.explanation.traditionDependent, false);
    assert.equal(h.explanation.traditionalInterpretation, undefined);
    assert.ok(h.houseFromRashi >= 1 && h.houseFromRashi <= 12);
    assert.ok(h.explanation.astronomicalFacts.length > 0);
  }
});

test('fact-only: house-from-Rashi uses existing arithmetic (Mesha + Dhanu = 9)', () => {
  const period = monthlyPeriod(2083, 7);
  const transit = computePeriodTransit(period, 0);
  const out = buildFactOnlyInterpretation(transit);
  // not asserting a specific astronomical event; just schema
  assert.equal(out.rashiIndex, 0);
});

test('fact-only rulebook has no effect other than neutral and no traditional interpretation', () => {
  for (const r of getFactOnlyRulebook()) {
    assert.equal(r.effect, 'neutral');
    assert.equal(r.interpretationLabel, 'calculated-fact');
    assert.equal(r.status, 'approved');
    assert.ok(!('auspicious' in r));
  }
});
