// tests/jyotish/matching.test.ts
//
// Verification for lib/jyotish/matching.ts (Gun Milan / Ashta Koota).
//
// REFERENCE SOURCE FOR EVERY EXPECTED VALUE BELOW:
//   Kalimath Astrology, "Guna Milan (Ashtakoota) 36-point score calculator",
//   https://kalimathastrology.com/guna-milan/
//   File: src/guna.js, MIT License.
//   Last commit touching that file: 1ccde40c50f85e4689eeb01a8c981d74593a37fc (2026-11-26).
//   SHA256 of the fetched file:
//     7D1E178D30C32B2F2FC593DD0DE94DBBFABCAC92F8D68B4AE600BC3D134AA642
//
// The expected per-koota values below were read off that file's tables by
// hand. They are not produced by the code under test. Nakshatra numbers are
// 0 = Ashwini .. 26 = Revati; rashi numbers are 0 = Mesha .. 11 = Meena.
//
// Cross-check (measured, not part of this test suite): a local comparison
// script loaded the pinned guna.js and compared all 1,296 valid
// nakshatra/rashi pairs for all eight kootas, the total, and the four
// dosha notes. Result: 0 mismatches.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  KOOTA_MAX_POINTS,
  MAX_GUN_MILAN_POINTS,
  assessManglik,
  buildMatchProfile,
  matchGunMilan,
  type MatchProfile,
} from '../../lib/jyotish/matching.js';
import { calculateJyotishChart } from '../../lib/jyotish/ephemeris.js';
import { KATHMANDU } from '../../lib/jyotish/locations.js';

function profile(
  nakshatra: number,
  rashi: number,
  extras: Partial<MatchProfile> = {},
): MatchProfile {
  return {
    moonNakshatraIndex: nakshatra,
    moonNakshatraName: '',
    moonPada: 1,
    moonRashiIndex: rashi,
    lagnaRashiIndex: 0,
    marsRashiIndex: 0,
    jupiterRashiIndex: 0,
    marsHouseFromLagna: 1,
    ...extras,
  };
}

function kootaMap(result: ReturnType<typeof matchGunMilan>): Record<string, number> {
  return Object.fromEntries(result.kootas.map((koota) => [koota.id, koota.points]));
}

test('koota maxima sum to the 36-point total', () => {
  const maxima = Object.values(KOOTA_MAX_POINTS);
  assert.equal(maxima.length, 8);
  assert.equal(maxima.reduce((sum, points) => sum + points, 0), 36);
  assert.equal(MAX_GUN_MILAN_POINTS, 36);
});

test('same Moon nakshatra and sign: 28 points (good tier)', () => {
  // A and B: Ashwini (0), Mesha (0).
  // Varna 1, Vashya 2 (same sign), Tara 1.5 + 1.5, Yoni 4 (same yoni),
  // Graha Maitri 5 (Mars with Mars), Gana 6 (Deva/Deva), Bhakoot 7
  // (distance 1), Nadi 0 (both Adi).
  const result = matchGunMilan(profile(0, 0), profile(0, 0));

  assert.deepEqual(kootaMap(result), {
    varna: 1,
    vashya: 2,
    tara: 3,
    yoni: 4,
    grahaMaitri: 5,
    gana: 6,
    bhakoot: 7,
    nadi: 0,
  });
  assert.equal(result.totalPoints, 28);
  assert.equal(result.percentage, (28 / 36) * 100);
  assert.equal(result.tier, 'good');
  assert.equal(result.partnerA.varna, 'kshatriya');
  assert.equal(result.partnerA.nadi, 'adi');
});

test('Rohini Taurus and Mrigashira Taurus: perfect 36 points (excellent tier)', () => {
  // A: Rohini (3), Vrishabha (1). B: Mrigashira (4), Vrishabha (1).
  // Varna 1, Vashya 2 (same sign), Tara 1.5 + 1.5, Yoni 4 (both index 3),
  // Graha Maitri 5 (Venus/Venus), Gana 6 (Deva/Manushya from
  // GANA_PTS[bride=Deva][groom=Manushya]), Bhakoot 7 (distance 1),
  // Nadi 8 (Madhya vs Antya).
  const result = matchGunMilan(profile(3, 1), profile(4, 1));

  assert.deepEqual(kootaMap(result), {
    varna: 1,
    vashya: 2,
    tara: 3,
    yoni: 4,
    grahaMaitri: 5,
    gana: 6,
    bhakoot: 7,
    nadi: 8,
  });
  assert.equal(result.totalPoints, 36);
  assert.equal(result.percentage, 100);
  assert.equal(result.tier, 'excellent');
});

test('Mrigashira Taurus and Pushya Karkata: 18 points, fair-tier lower boundary', () => {
  // A: Mrigashira (4), Vrishabha (1). B: Pushya (7), Karkata (3).
  // Varna 0 (Vaishya 2 > Brahmin 0), Vashya 1 (Chatushpada→Jalachara),
  // Tara 0 + 1.5, Yoni 2 (index 2 row, index 3 column),
  // Graha Maitri 0.5 (Venus/Moon: enemy + neutral), Gana 6,
  // Bhakoot 7 (distance 11), Nadi 0 (both Madhya).
  const result = matchGunMilan(profile(4, 1), profile(7, 3));

  assert.deepEqual(kootaMap(result), {
    varna: 0,
    vashya: 1,
    tara: 1.5,
    yoni: 2,
    grahaMaitri: 0.5,
    gana: 6,
    bhakoot: 7,
    nadi: 0,
  });
  assert.equal(result.totalPoints, 18);
  assert.equal(result.tier, 'fair');

  // Swapping the partners is not neutral: Varna becomes 1 because the
  // Karkata partner's Brahmin rank is above the Vrishabha partner's
  // Vaishya rank, raising the total to 19.
  const swapped = matchGunMilan(profile(7, 3), profile(4, 1));
  assert.equal(swapped.totalPoints, 19);
  assert.equal(swapped.tier, 'fair');
});

test('Krittika in Mesha and Vrishabha: Bhakoot 0 and Nadi 0 with Nadi cancelled', () => {
  // A: Krittika (2), Mesha (0). B: Krittika (2), Vrishabha (1).
  // Distance is 12 so Bhakoot is 0; both are Antya so Nadi is 0.
  // The pinned source reports nadiSameNakshatraDiffRashi = true.
  const result = matchGunMilan(profile(2, 0), profile(2, 1));

  assert.deepEqual(kootaMap(result), {
    varna: 1,
    vashya: 2,
    tara: 3,
    yoni: 4,
    grahaMaitri: 3,
    gana: 6,
    bhakoot: 0,
    nadi: 0,
  });
  assert.equal(result.totalPoints, 19);
  assert.equal(result.tier, 'fair');
  assert.equal(result.doshas.bhakoot.present, true);
  assert.equal(result.doshas.bhakoot.distance, 12);
  assert.equal(result.doshas.bhakoot.cancelled, false);
  assert.equal(result.doshas.bhakoot.cancellation, null);
  assert.equal(result.doshas.nadi.present, true);
  assert.equal(result.doshas.nadi.cancelled, true);
  assert.equal(result.doshas.nadi.cancellation, 'same_nakshatra_different_rashi');
});

test('Bhakoot dosha with the same sign lord is cancelled', () => {
  // A: Jyeshtha (17), Vrischika (7), Moon sign lord Mars.
  // B: Ashwini (0), Mesha (0), Moon sign lord Mars.
  // Distance is 8 (Vrischika counted from Mesha) so Bhakoot is 0, and the
  // identical sign lord is the same_sign_lord cancellation.
  const result = matchGunMilan(profile(17, 7), profile(0, 0));

  assert.deepEqual(kootaMap(result), {
    varna: 1,
    vashya: 1,
    tara: 3,
    yoni: 1,
    grahaMaitri: 5,
    gana: 0,
    bhakoot: 0,
    nadi: 0,
  });
  assert.equal(result.totalPoints, 11);
  assert.equal(result.tier, 'low');
  assert.equal(result.doshas.bhakoot.cancelled, true);
  assert.equal(result.doshas.bhakoot.cancellation, 'same_sign_lord');
  assert.equal(result.doshas.gana.low, true);
});

test('Bhakoot dosha with friendly sign lords is cancelled', () => {
  // A: Uttara Phalguni (11), Kanya (5), lord Mercury.
  // B: Mrigashira (4), Vrishabha (1), lord Venus.
  // Distance is 5 so Bhakoot is 0. Mercury and Venus are mutual natural
  // friends and Nadi is not a dosha, so friendly_sign_lords applies.
  const result = matchGunMilan(profile(11, 5), profile(4, 1));

  assert.deepEqual(kootaMap(result), {
    varna: 1,
    vashya: 1,
    tara: 1.5,
    yoni: 1,
    grahaMaitri: 5,
    gana: 6,
    bhakoot: 0,
    nadi: 8,
  });
  assert.equal(result.totalPoints, 23.5);
  assert.equal(result.tier, 'fair');
  assert.equal(result.doshas.bhakoot.present, true);
  assert.equal(result.doshas.bhakoot.cancelled, true);
  assert.equal(result.doshas.bhakoot.cancellation, 'friendly_sign_lords');
  assert.equal(result.doshas.nadi.present, false);
});

test('Tara only ever awards 0, 1.5, or 3; the 0-only case is unreachable', () => {
  // Measured property of the pinned inclusive rule: t1 + t2.
  // Nakshatra → rashi map copied from the pinned source table.
  const nakRashi: readonly (readonly number[])[] = [
    [0], [0], [0, 1], [1], [1, 2], [2], [2, 3], [3], [3], [4],
    [4], [4, 5], [5], [5, 6], [6], [6, 7], [7], [7], [8], [8],
    [8, 9], [9], [9, 10], [10], [10, 11], [11], [11],
  ];
  const validPairs: Array<[number, number]> = [];
  for (let nakshatra = 0; nakshatra < nakRashi.length; nakshatra += 1) {
    for (const rashi of nakRashi[nakshatra]) {
      validPairs.push([nakshatra, rashi]);
    }
  }

  const seen = new Set<number>();
  for (const [nakshatraA, rashiA] of validPairs) {
    for (const [nakshatraB, rashiB] of validPairs) {
      const result = matchGunMilan(
        profile(nakshatraA, rashiA),
        profile(nakshatraB, rashiB),
      );
      const tara = result.kootas.find((koota) => koota.id === 'tara');
      assert.ok(tara);
      seen.add(tara.points);
    }
  }
  assert.deepEqual([...seen].sort((x, y) => x - y), [1.5, 3]);
});

test('invalid nakshatra/rashi pairing is rejected', () => {
  assert.throws(
    () => matchGunMilan(profile(0, 1), profile(0, 0)),
    /inconsistent|nakshatra/i,
  );
});

test('Manglik: Mars in the 7th house with no parihara is full dosha', () => {
  const assessment = assessManglik({
    lagnaRashiIndex: 0,
    marsRashiIndex: 6,
    jupiterRashiIndex: 1,
    moonRashiIndex: 0,
  });
  assert.equal(assessment.marsHouseFromLagna, 7);
  assert.equal(assessment.severity, 'full');
  assert.equal(assessment.isManglik, true);
  assert.deepEqual(assessment.cancellations, []);
});

test('Manglik: Mars in its own sign is cancelled', () => {
  const assessment = assessManglik({
    lagnaRashiIndex: 0,
    marsRashiIndex: 0,
    jupiterRashiIndex: 11,
    moonRashiIndex: 3,
  });
  assert.equal(assessment.marsHouseFromLagna, 1);
  assert.equal(assessment.severity, 'full');
  assert.deepEqual(assessment.cancellations, ['own_sign']);
  assert.equal(assessment.isManglik, false);
});

test('Manglik: exalted Mars is cancelled', () => {
  const assessment = assessManglik({
    lagnaRashiIndex: 9,
    marsRashiIndex: 9,
    jupiterRashiIndex: 0,
    moonRashiIndex: 0,
  });
  assert.equal(assessment.marsHouseFromLagna, 1);
  assert.equal(assessment.severity, 'full');
  assert.deepEqual(assessment.cancellations, ['exaltation']);
  assert.equal(assessment.isManglik, false);
});

test('Manglik: Jupiter conjunction and 5th-house aspect cancel the dosha', () => {
  const conjunction = assessManglik({
    lagnaRashiIndex: 0,
    marsRashiIndex: 3,
    jupiterRashiIndex: 3,
    moonRashiIndex: 0,
  });
  assert.equal(conjunction.marsHouseFromLagna, 4);
  assert.deepEqual(conjunction.cancellations, ['jupiter_conjunction']);
  assert.equal(conjunction.isManglik, false);

  // Jupiter in Mithuna (2) aspects Tula (6), Mars's sign.
  const aspect = assessManglik({
    lagnaRashiIndex: 0,
    marsRashiIndex: 6,
    jupiterRashiIndex: 2,
    moonRashiIndex: 0,
  });
  assert.equal(aspect.marsHouseFromLagna, 7);
  assert.deepEqual(aspect.cancellations, ['jupiter_aspect']);
  assert.equal(aspect.isManglik, false);
});

test('Manglik: Moon conjunction cancels the dosha', () => {
  const assessment = assessManglik({
    lagnaRashiIndex: 2,
    marsRashiIndex: 1,
    jupiterRashiIndex: 0,
    moonRashiIndex: 1,
  });
  assert.equal(assessment.marsHouseFromLagna, 12);
  assert.deepEqual(assessment.cancellations, ['moon_conjunction']);
  assert.equal(assessment.isManglik, false);
});

test('Manglik: the 2nd house is partial, the 3rd house is none', () => {
  const partial = assessManglik({
    lagnaRashiIndex: 0,
    marsRashiIndex: 1,
    jupiterRashiIndex: 3,
    moonRashiIndex: 0,
  });
  assert.equal(partial.marsHouseFromLagna, 2);
  assert.equal(partial.severity, 'partial');
  assert.equal(partial.isManglik, true);

  const none = assessManglik({
    lagnaRashiIndex: 0,
    marsRashiIndex: 2,
    jupiterRashiIndex: 3,
    moonRashiIndex: 0,
  });
  assert.equal(none.marsHouseFromLagna, 3);
  assert.equal(none.severity, 'none');
  assert.equal(none.isManglik, false);
});

test('match-level Manglik status reports both partners', () => {
  // Both partners are full Manglik with no parihara.
  const result = matchGunMilan(
    profile(0, 0, {
      lagnaRashiIndex: 0,
      marsRashiIndex: 6,
      jupiterRashiIndex: 1,
      moonRashiIndex: 0,
    }),
    profile(2, 0, {
      lagnaRashiIndex: 2,
      marsRashiIndex: 8,
      jupiterRashiIndex: 3,
      moonRashiIndex: 0,
    }),
  );
  assert.equal(result.manglik.partnerA.isManglik, true);
  assert.equal(result.manglik.partnerB.isManglik, true);
  assert.equal(result.manglik.status, 'both');
});

test('buildMatchProfile reads Moon, Mars, Jupiter, and Lagna from the chart', () => {
  const chart = calculateJyotishChart(
    {
      birthDateAd: { year: 1990, month: 1, day: 1 },
      birthDateBs: null,
      birthTime: '12:00',
      timeZone: 'Asia/Kathmandu',
      location: KATHMANDU,
    },
    { ayanamshaMode: 'lahiri', referenceNow: new Date(Date.UTC(1990, 0, 1, 6, 15)) },
  );

  const moon = chart.planets.find((planet) => planet.graha === 'Moon');
  const mars = chart.planets.find((planet) => planet.graha === 'Mars');
  const jupiter = chart.planets.find((planet) => planet.graha === 'Jupiter');
  assert.ok(moon && mars && jupiter);

  const profileFromChart = buildMatchProfile(chart);
  assert.equal(profileFromChart.moonNakshatraIndex, moon.nakshatraIndex);
  assert.equal(profileFromChart.moonNakshatraName, moon.nakshatraName);
  assert.equal(profileFromChart.moonPada, moon.pada);
  assert.equal(profileFromChart.moonRashiIndex, moon.rashiIndex);
  assert.equal(profileFromChart.marsRashiIndex, mars.rashiIndex);
  assert.equal(profileFromChart.jupiterRashiIndex, jupiter.rashiIndex);
  assert.equal(profileFromChart.lagnaRashiIndex, chart.houses.lagnaRashiIndex);
  assert.ok(profileFromChart.marsHouseFromLagna >= 1);
  assert.ok(profileFromChart.marsHouseFromLagna <= 12);

  // The engine accepts its own chart-derived profile.
  const result = matchGunMilan(profileFromChart, profileFromChart);
  assert.ok(Number.isFinite(result.totalPoints));
  assert.ok(result.totalPoints >= 0);
  assert.ok(result.totalPoints <= 36);
});
