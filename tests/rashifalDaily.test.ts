import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { LocaleProvider } from '../contexts/LocaleContext.js';
import { en } from '../lib/i18n/en.js';
import { ne } from '../lib/i18n/ne.js';
import { RASHIFAL_READINGS } from '../lib/rashifalReadings.js';
import { RashifalPage } from '../src/pages/RashifalPage.js';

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
});
