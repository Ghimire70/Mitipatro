import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { LocaleProvider } from '../contexts/LocaleContext.js';
import { en } from '../lib/i18n/en.js';
import { ne } from '../lib/i18n/ne.js';
import type { Locale } from '../lib/i18n/types.js';
import { RashifalPeriodicPanel } from '../src/components/RasifalPeriodicPanel.js';
import { RASHIS } from '../lib/rashifal.js';
import { monthlyPeriod, yearlyPeriod, dailyPeriod, BS_MIN_YEAR, BS_MAX_YEAR } from '../lib/rashifalPeriod.js';
import { computePeriodTransit, houseFromRashi } from '../lib/rashifalTransit.js';
import { buildFactOnlyInterpretation } from '../lib/rashifalInterpretation.js';
import { previousMonthlyPeriod, previousYearlyPeriod } from '../lib/rashifalComparison.js';
import { isArchivePeriodSupported } from '../lib/rashifalArchive.js';
import { formatTransitionDate } from '../lib/rashifalEventFormat.js';
import { findPlanetaryTransition } from '../lib/astronomy/planetaryTransitions.js';

// Focused functional audit BEFORE any traditional interpretation rules.

test('audit: all 12 Rashis display correct facts; house from selected Chandra Rashi', () => {
  const period = monthlyPeriod(2083, 7);
  assert.equal(RASHIS.length, 12);
  for (let i = 0; i < 12; i++) {
    const transit = computePeriodTransit(period, i);
    assert.equal(transit.rashiIndex, i, `rashiIndex ${i}`);
    const out = buildFactOnlyInterpretation(transit);
    assert.ok(out.hits.length > 0, `rashi ${i} no hits`);
    assert.ok(out.hits.every((h) => h.effect === 'neutral' && h.interpretationLabel === 'calculated-fact'));
    // own sign = house 1 from selected Rashi
    assert.equal(houseFromRashi(i, i), 1);
    // next sign = house 2
    assert.equal(houseFromRashi(i, (i + 1) % 12), 2);
    // previous sign = house 12
    assert.equal(houseFromRashi(i, (i + 11) % 12), 12);
    for (const h of out.hits) assert.ok(h.houseFromRashi >= 1 && h.houseFromRashi <= 12);
  }
});

test('audit: monthly + yearly periods use correct BS dates', () => {
  const m = monthlyPeriod(2083, 7); // Kartik 2083 BS = 2026-10-18..2026-11-16 AD (existing bsConverter)
  assert.deepEqual(m.bsStart, { year: 2083, month: 7, day: 1 });
  assert.deepEqual(m.bsEnd, { year: 2083, month: 7, day: 30 });
  assert.deepEqual(m.adStart, { year: 2026, month: 10, day: 18 });
  assert.deepEqual(m.adEnd, { year: 2026, month: 11, day: 16 });
  const y = yearlyPeriod(2083);
  assert.deepEqual(y.bsStart, { year: 2083, month: 1, day: 1 });
  assert.equal(y.bsEnd.month, 12);
  assert.ok(y.startUtc < y.endUtc);
  const d = dailyPeriod(2083, 7, 1);
  assert.deepEqual(d.bsStart, { year: 2083, month: 7, day: 1 });
  assert.deepEqual(d.bsEnd, { year: 2083, month: 7, day: 1 });
});

test('audit: timeline events display correct Nepal-local dates', () => {
  // Independent source basis: Saturn->Pisces 29 Mar 2025 vedicmarga.com (existing reference test). No prediction.
  const t = findPlanetaryTransition('lahiri', new Date('2025-03-28T06:15:00Z'), 'Saturn');
  assert.equal(t.nextRashiName.toLowerCase(), 'meen');
  assert.ok(t.kathmanduDisplay.endsWith('+05:45'));
  const d = formatTransitionDate(t.utcInstant.toISOString(), t.kathmanduDisplay);
  assert.equal(d.adDate, t.kathmanduDisplay.slice(0, 10));
  assert.ok(d.kathmanduDisplay?.endsWith('+05:45'));
  // BS date is a valid converted BS string; not UTC.
  assert.match(d.bsDate, /^\d{4}-\d{2}-\d{2}$/);
  // NPT offset applied in kathmanduDisplay.
  assert.ok(!t.kathmanduDisplay.endsWith('Z'));
});

test('audit: previous-period comparisons use correct periods', () => {
  const m = monthlyPeriod(2083, 7);
  const pm = previousMonthlyPeriod(m);
  assert.deepEqual({ year: pm.bsYear, month: pm.bsMonth }, { year: 2083, month: 6 });
  const first = monthlyPeriod(2083, 1);
  const prevFirst = previousMonthlyPeriod(first);
  assert.deepEqual({ year: prevFirst.bsYear, month: prevFirst.bsMonth }, { year: 2082, month: 12 });
  const y = yearlyPeriod(2083);
  const py = previousYearlyPeriod(y);
  assert.equal(py.bsYear, 2082);
  assert.deepEqual(py.bsStart, { year: 2082, month: 1, day: 1 });
});

test('audit: unsupported periods rejected; not shown as zero; no previous at boundary', () => {
  assert.throws(() => monthlyPeriod(BS_MIN_YEAR - 1, 1));
  assert.throws(() => yearlyPeriod(BS_MAX_YEAR + 1));
  assert.throws(() => monthlyPeriod(2083, 13));
  assert.throws(() => monthlyPeriod(2083, 0));
  assert.equal(isArchivePeriodSupported('monthly', 1999, 1), false);
  assert.equal(isArchivePeriodSupported('yearly', 2091), false);
  assert.equal(isArchivePeriodSupported('monthly', 2083, 13), false);
  // previous period at supported boundary throws when unsupported
  assert.throws(() => previousMonthlyPeriod(monthlyPeriod(BS_MIN_YEAR, 1)));
  assert.throws(() => previousYearlyPeriod(yearlyPeriod(BS_MIN_YEAR)));
});

test('audit UI SSR: monthly/yearly render fact-only sections; unsupported explicit', () => {
  const renderPanel = (kind: 'monthly' | 'yearly', bsYear = 2083, locale?: Locale) => {
    const panel = React.createElement(RashifalPeriodicPanel, {
      kind,
      bsYear,
      bsMonth: kind === 'monthly' ? 7 : undefined,
      rashiId: 'mesha',
      onNavigate: () => {},
    });
    return renderToString(
      locale
        ? React.createElement(LocaleProvider, { initialLocale: locale, children: panel })
        : React.createElement(LocaleProvider, null, panel),
    );
  };
  for (const locale of ['en', 'ne'] as const) {
    const dictionary = locale === 'ne' ? ne : en;
    for (const kind of ['monthly', 'yearly'] as const) {
      const html = renderPanel(kind, 2083, locale);
      assert.ok(html.includes('effect=neutral'));
      assert.ok(html.includes('interpretationLabel=calculated-fact'));
      assert.ok(html.includes(dictionary.routes.rashifalPeriodic.overallPlanetaryOverview));
      assert.ok(html.includes(dictionary.routes.rashifalPeriodic.planetaryMovements));
      assert.ok(html.includes(dictionary.routes.rashifalPeriodic.retrogradeActivity));
      assert.ok(html.includes(dictionary.routes.rashifalPeriodic.periodTimeline));
      assert.ok(html.includes(dictionary.routes.rashifalPeriodic.factOnlyDisclaimer));
      assert.ok(html.includes(dictionary.routes.grahaNames.sun));
      assert.ok(html.includes(dictionary.routes.rashifalPeriodic.converged));
    }

    for (const kind of ['monthly', 'yearly'] as const) {
      const unsupported = renderPanel(kind, 1999, locale);
      assert.ok(unsupported.includes(dictionary.routes.rashifalUnavailable));
      assert.ok(unsupported.includes(dictionary.routes.rashifalPeriodic.factOnlyDisclaimer));
      assert.ok(!unsupported.includes('effect=neutral'));
    }
  }
});
