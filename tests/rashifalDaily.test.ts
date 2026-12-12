import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { LocaleProvider } from '../contexts/LocaleContext.js';
import { en } from '../lib/i18n/en.js';
import { ne } from '../lib/i18n/ne.js';
import type { Locale } from '../lib/i18n/types.js';
import { RASHIFAL_READINGS } from '../lib/rashifalReadings.js';
import { RashifalPage } from '../src/pages/RashifalPage.js';

const sampleNowMs = Date.UTC(2026, 10, 14, 6, 15, 0);

function renderPage(locale: Locale, period: 'daily' | 'weekly' | 'monthly' | 'yearly', nowMs = sampleNowMs) {
  const page = React.createElement(RashifalPage, {
    faqs: [],
    nowMs,
    onNavigate: () => undefined,
    rashifalIndexingEnabled: true,
    period,
    periodBsYear: period === 'monthly' || period === 'yearly' ? 2083 : undefined,
    periodBsMonth: period === 'monthly' ? 7 : undefined,
  });
  return renderToString(
    React.createElement(LocaleProvider, { initialLocale: locale, children: page }),
  );
}

test('all twelve approved daily readings have faithful English text and lucky-color fields', () => {
  const approved = RASHIFAL_READINGS.filter(
    (reading) => reading.variant === 'a' && reading.approved === true,
  );

  assert.equal(approved.length, 12);
  assert.deepEqual(approved.map((reading) => reading.position), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

  for (const reading of approved) {
    assert.equal(reading.source, 'original-editorial');
    assert.ok(reading.textNe.trim().length > 0);
    assert.ok(reading.textEn?.trim(), `missing textEn at position ${reading.position}`);
    assert.ok(reading.luckyColorNe?.trim().length);
    assert.ok(reading.luckyColorEn?.trim(), `missing luckyColorEn at position ${reading.position}`);
  }

  assert.equal(
    approved.find((reading) => reading.position === 4)?.textEn,
    'Give some time to your family and personal life. Time spent in a peaceful environment can lighten the mind.',
  );
});

test('daily page renders an approved English reading and not an editorial fallback in English', () => {
  const html = renderToString(
    React.createElement(
      LocaleProvider,
      null,
      React.createElement(RashifalPage, {
        faqs: [],
        nowMs: Date.UTC(2026, 10, 14, 6, 15, 0),
        onNavigate: () => undefined,
        rashifalIndexingEnabled: true,
      }),
    ),
  );

  const reading = RASHIFAL_READINGS.find(
    (candidate) => candidate.variant === 'a' && candidate.approved === true && candidate.position === 1,
  );
  assert.ok(reading?.textEn);
  assert.ok(html.includes(reading.textEn));
  assert.ok(html.includes('Moon position'));
  assert.ok(html.includes('Lucky color'));
  assert.ok(!html.includes('Editorial content not available.'));
});

test('every new i18n key exists in both English and Nepali', () => {
  assert.equal(en.routes.rashifalMoonSignChangesToday, 'Moon sign changes today');
  assert.equal(ne.routes.rashifalMoonSignChangesToday, 'चन्द्रमाको राशि परिवर्तन आज');
  assert.deepEqual(ne.routes.grahaNames, {
    sun: 'सूर्य',
    moon: 'चन्द्रमा',
    mars: 'मङ्गल',
    mercury: 'बुध',
    jupiter: 'बृहस्पति',
    venus: 'शुक्र',
    saturn: 'शनि',
  });
  assert.equal(en.routes.rashifalPeriodic.convergedTrue, 'true');
  assert.equal(en.routes.rashifalPeriodic.convergedFalse, 'false');
  assert.equal(ne.routes.rashifalPeriodic.convergedTrue, 'सत्य');
  assert.equal(ne.routes.rashifalPeriodic.convergedFalse, 'असत्य');
});

test('daily, weekly, monthly, and yearly pages render in both locales with localized fallbacks', () => {
  for (const locale of ['en', 'ne'] as const) {
    const dictionary = locale === 'ne' ? ne : en;
    for (const period of ['daily', 'weekly', 'monthly', 'yearly'] as const) {
      const html = renderPage(locale, period);
      assert.ok(
        html.includes(`${dictionary.routes.rashifalPeriod[period]} ${dictionary.navigation.rashifal}`),
        `${locale} ${period} heading is missing`,
      );
      assert.ok(html.includes(dictionary.routes.rashifalNoPrediction));

      if (period === 'daily') {
        assert.ok(html.includes(dictionary.routes.rashifalMoonPosition));
        assert.ok(html.includes(dictionary.routes.rashifalDisclaimer.slice(0, 10)));
      } else if (period === 'weekly') {
        assert.ok(html.includes(dictionary.routes.rashifalCalculatedFacts));
      } else {
        assert.ok(html.includes(dictionary.routes.rashifalTransitTitle));
        assert.ok(html.includes(dictionary.routes.rashifalPeriodic.factOnlyDisclaimer));
      }
    }

    const unavailableWeekly = renderPage(
      locale,
      'weekly',
      new Date('2026-11-15T06:15:00.000Z').getTime(),
    );
    assert.ok(unavailableWeekly.includes(dictionary.routes.rashifalWeeklyUnavailable));
    assert.ok(unavailableWeekly.includes(dictionary.routes.rashifalPeriodic.factOnlyDisclaimer));
  }
});
