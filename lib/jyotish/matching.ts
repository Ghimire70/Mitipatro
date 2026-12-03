// lib/jyotish/matching.ts
//
// Gun Milan / Ashta Koota (36-point) compatibility engine.
//
// SOURCE OF THE SCORING TABLES (pinned; not written from memory):
//   Kalimath Astrology, "Guna Milan (Ashtakoota) 36-point score calculator",
//   https://kalimathastrology.com/guna-milan/
//   File: src/guna.js, MIT License.
//   Last commit touching that file: 1ccde40c50f85e4689eeb01a8c981d74593a37fc (2026-11-26).
//   SHA256 of the fetched guna.js:
//     7D1E178D30C32B2F2FC593DD0DE94DBBFABCAC92F8D68B4AE600BC3D134AA642
//   Every numeric table below is copied from that file.
//
// Conventions in that source (reproduced unchanged):
//   - Varna by Moon sign.
//   - Vashya by whole sign, five groups.
//   - Tara counted inclusively in both directions (1.5 / 0 each way).
//   - Yoni symmetric 14x14 table.
//   - Graha Maitri by natural friendship of the sign lords.
//   - Gana and Nadi by Moon nakshatra.
//   - Bhakoot by groom-from-bride sign distance (2,5,6,8,9,12 are dosha).
//
// KNOWN DIVERGENCES (documented, not tuned):
//   - BalenduS/samanvaya-kundli calculations.js treats Tara count 1
//     (same nakshatra) as bad and splits Sagittarius/Capricorn Vashya by
//     degree. This module follows Kalimath Astrology instead.
//
// MANGALIK / KUJA DOSHA (kept separate from the 36-point score):
//   Source: https://kalimathastrology.com/manglik-dosh-check-dehradun/
//   1st, 4th, 7th, 8th, 12th house from Lagna = full; 2nd house = partial.
//   Parihara (cancellation): Mars in own sign, Mars exalted, Jupiter's
//   aspect or conjunction on Mars, Moon conjunct Mars.
//   NOT implemented because unverified: Venus as a reference point and
//   sign+house-specific exceptions.
//
// This module has no React and no i18n imports.

import type { GrahaId, JyotishCalculationResult } from './types.js';

/* ------------------------------------------------------------------ */
/* PUBLIC TYPES                                                       */
/* ------------------------------------------------------------------ */

export type KootaId =
  | 'varna'
  | 'vashya'
  | 'tara'
  | 'yoni'
  | 'grahaMaitri'
  | 'gana'
  | 'bhakoot'
  | 'nadi';

export type MatchTier = 'low' | 'fair' | 'good' | 'excellent';

export type VarnaId = 'brahmin' | 'kshatriya' | 'vaishya' | 'shudra';
export type VashyaId = 'chatushpada' | 'manava' | 'jalachara' | 'vanachara' | 'keeta';
export type GanaId = 'deva' | 'manushya' | 'rakshasa';
export type NadiId = 'adi' | 'madhya' | 'antya';

export type ManglikSeverity = 'none' | 'partial' | 'full';

export type ManglikCancellation =
  | 'own_sign'
  | 'exaltation'
  | 'jupiter_aspect'
  | 'jupiter_conjunction'
  | 'moon_conjunction';

export interface KootaScore {
  id: KootaId;
  points: number;
  maxPoints: number;
}

/** Moon-based inputs required by the eight kootas, plus Manglik inputs. */
export interface MatchProfile {
  moonNakshatraIndex: number;
  moonNakshatraName: string;
  moonPada: number;
  moonRashiIndex: number;
  lagnaRashiIndex: number;
  marsRashiIndex: number;
  jupiterRashiIndex: number;
  /** 1-based whole-sign house of Mars counted from the Lagna. */
  marsHouseFromLagna: number;
}

export interface NadiDoshaAssessment {
  present: boolean;
  cancelled: boolean;
  /** `same_nakshatra_different_rashi` is the cancellation reported by the pinned source. */
  cancellation: 'same_nakshatra_different_rashi' | null;
}

export interface BhakootDoshaAssessment {
  present: boolean;
  cancelled: boolean;
  cancellation: 'same_sign_lord' | 'friendly_sign_lords' | null;
  /** Groom's sign counted from the bride's sign (1..12). */
  distance: number;
}

export interface GanaDoshaAssessment {
  /** True when the Gana koota awarded 1 point or less. */
  low: boolean;
  partnerA: GanaId;
  partnerB: GanaId;
}

export interface ManglikAssessment {
  marsHouseFromLagna: number;
  severity: ManglikSeverity;
  isManglik: boolean;
  cancellations: ManglikCancellation[];
}

export type ManglikMatchStatus = 'none' | 'one' | 'both';

export interface ManglikMatchAssessment {
  partnerA: ManglikAssessment;
  partnerB: ManglikAssessment;
  status: ManglikMatchStatus;
}

export interface GunMilanResult {
  partnerA: {
    profile: MatchProfile;
    varna: VarnaId;
    vashya: VashyaId;
    gana: GanaId;
    nadi: NadiId;
    signLord: GrahaId;
    manglik: ManglikAssessment;
  };
  partnerB: {
    profile: MatchProfile;
    varna: VarnaId;
    vashya: VashyaId;
    gana: GanaId;
    nadi: NadiId;
    signLord: GrahaId;
    manglik: ManglikAssessment;
  };
  kootas: KootaScore[];
  totalPoints: number;
  maxPoints: number;
  percentage: number;
  tier: MatchTier;
  doshas: {
    nadi: NadiDoshaAssessment;
    bhakoot: BhakootDoshaAssessment;
    gana: GanaDoshaAssessment;
  };
  manglik: ManglikMatchAssessment;
  /** Tara results in both directions before summing, included for the UI table. */
  tara: {
    partnerAToB: number;
    partnerBToA: number;
  };
}

/* ------------------------------------------------------------------ */
/* SCORING TABLES — copied verbatim from Kalimath Astrology guna.js   */
/* ------------------------------------------------------------------ */

/** Nakshatra → the rashi (sign) or signs it can occupy (index 0..26). */
const NAK_RASHI: readonly (readonly number[])[] = [
  [0], [0], [0, 1], [1], [1, 2], [2], [2, 3], [3], [3], [4],
  [4], [4, 5], [5], [5, 6], [6], [6, 7], [7], [7], [8], [8],
  [8, 9], [9], [9, 10], [10], [10, 11], [11], [11],
];

/**
 * Varna per rashi. The pinned source stores ranks
 * `[1,2,3,0, 1,2,3,0, 1,2,3,0]` where 0 Brahmin, 1 Kshatriya,
 * 2 Vaishya, 3 Shudra; the names below are that array expanded.
 */
const VARNA: readonly VarnaId[] = [
  'kshatriya', 'vaishya', 'shudra', 'brahmin',
  'kshatriya', 'vaishya', 'shudra', 'brahmin',
  'kshatriya', 'vaishya', 'shudra', 'brahmin',
];

const VARNA_RANK: Readonly<Record<VarnaId, number>> = {
  brahmin: 0,
  kshatriya: 1,
  vaishya: 2,
  shudra: 3,
};

/** Vashya per rashi. */
const VASHYA: readonly VashyaId[] = [
  'chatushpada', 'chatushpada', 'manava', 'jalachara',
  'vanachara', 'manava', 'manava', 'keeta',
  'manava', 'jalachara', 'manava', 'jalachara',
];

/** Vashya points: [groom][bride]. */
const VASHYA_PTS: readonly (readonly number[])[] = [
  [2, 1, 1, 0, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0, 0, 0, 2, 0],
  [1, 1, 1, 0, 2],
];

const VASHYA_ORDER: readonly VashyaId[] = [
  'chatushpada', 'manava', 'jalachara', 'vanachara', 'keeta',
];

/** Yoni index per nakshatra (0..13). The pinned source does not name the 14 animals. */
const YONI: readonly number[] = [
  0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8,
  9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1,
];

/** Symmetric 14x14 Yoni points. */
const YONI_PTS: readonly (readonly number[])[] = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 1, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [1, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];

/** Planet order used by the source tables: 0 Sun … 6 Saturn. */
const PLANET_ORDER: readonly GrahaId[] = [
  'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn',
];

/** Sign lord index per rashi, in PLANET_ORDER indices. */
const LORD: readonly number[] = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];

/**
 * Natural relationship of planet a towards b:
 * 1 friend, 0 neutral, -1 enemy. Diagonal 9 is self.
 */
const REL: readonly (readonly number[])[] = [
  [9, 1, 1, 0, 1, -1, -1],
  [1, 9, 0, 1, 0, 0, 0],
  [1, 1, 9, -1, 1, 0, 0],
  [1, -1, 0, 9, 0, 1, 0],
  [1, 1, 1, -1, 9, -1, 0],
  [-1, -1, 0, 1, 0, 9, 1],
  [-1, -1, -1, 1, 0, 1, 9],
];

/** Gana per nakshatra. */
const GANA: readonly GanaId[] = [
  'deva', 'manushya', 'rakshasa', 'manushya', 'deva', 'manushya', 'deva',
  'deva', 'rakshasa', 'rakshasa', 'manushya', 'manushya', 'deva',
  'rakshasa', 'deva', 'rakshasa', 'deva', 'rakshasa', 'rakshasa',
  'manushya', 'manushya', 'deva', 'rakshasa', 'rakshasa', 'manushya',
  'manushya', 'deva',
];

/** Gana points: [bride][groom]. */
const GANA_PTS: readonly (readonly number[])[] = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
];

const GANA_ORDER: readonly GanaId[] = ['deva', 'manushya', 'rakshasa'];

/** Nadi per nakshatra. */
const NADI: readonly NadiId[] = [
  'adi', 'madhya', 'antya', 'antya', 'madhya', 'adi', 'adi',
  'madhya', 'antya', 'antya', 'madhya', 'adi', 'adi',
  'madhya', 'antya', 'antya', 'madhya', 'adi', 'adi',
  'madhya', 'antya', 'antya', 'madhya', 'adi', 'adi',
  'madhya', 'antya',
];

/** Sign distances (groom counted from bride) that carry Bhakoot dosha. */
const BHAKOOT_DOSHA_DISTANCES: readonly number[] = [2, 12, 5, 9, 6, 8];

/* ------------------------------------------------------------------ */
/* CONSTANTS                                                          */
/* ------------------------------------------------------------------ */

export const KOOTA_MAX_POINTS: Readonly<Record<KootaId, number>> = {
  varna: 1,
  vashya: 2,
  tara: 3,
  yoni: 4,
  grahaMaitri: 5,
  gana: 6,
  bhakoot: 7,
  nadi: 8,
};

export const MAX_GUN_MILAN_POINTS = 36;

/** Houses counted from the Lagna that carry full Manglik dosha. */
const MANGLIK_FULL_HOUSES: readonly number[] = [1, 4, 7, 8, 12];
/** Second house carries partial Manglik dosha. */
const MANGLIK_PARTIAL_HOUSE = 2;

/** Mars own signs: Mesha (0) and Vrischika (7). Source: BPHS rashi lordship. */
const MARS_OWN_SIGNS: readonly number[] = [0, 7];
/** Mars exaltation: Makara (9). Source: BPHS Ch. 10. */
const MARS_EXALTATION_SIGN = 9;

/** Houses aspected by Jupiter, counted from Jupiter (5th, 7th, 9th). */
const JUPITER_ASPECT_OFFSETS: readonly number[] = [4, 6, 8];

/* ------------------------------------------------------------------ */
/* SMALL HELPERS                                                      */
/* ------------------------------------------------------------------ */

function normalizeSign(index: number): number {
  const value = Math.trunc(index) % 12;
  return value < 0 ? value + 12 : value;
}

function areFriends(a: number, b: number): boolean {
  return REL[a][b] === 1 && REL[b][a] === 1;
}

/** Graha Maitri points from the two sign-lord indices. */
function maitriPoints(a: number, b: number): number {
  if (a === b) return 5;
  const x = REL[a][b];
  const y = REL[b][a];
  const sum = x + y;
  if (x === 1 && y === 1) return 5;
  if (sum === 1) return 4; // friend + neutral
  if (x === 0 && y === 0) return 3;
  if (x !== y && sum === 0) return 1; // friend + enemy
  if (sum === -1) return 0.5; // neutral + enemy
  return 0; // both enemies
}

/**
 * Tara is counted inclusively from one nakshatra to the other.
 * Source remainder 3, 5, 7 is inauspicious; returns 1.5 or 0.
 */
function taraPoints(from: number, to: number): number {
  const count = ((to - from + 27) % 27) + 1;
  const remainder = count % 9;
  return remainder === 3 || remainder === 5 || remainder === 7 ? 0 : 1.5;
}

function tierFor(total: number): MatchTier {
  if (total < 18) return 'low';
  if (total < 25) return 'fair';
  if (total < 33) return 'good';
  return 'excellent';
}

/* ------------------------------------------------------------------ */
/* PROFILE + MANGALIK                                                 */
/* ------------------------------------------------------------------ */

function requirePlanet(result: JyotishCalculationResult, graha: GrahaId) {
  const planet = result.planets.find((item) => item.graha === graha);
  if (!planet) {
    throw new Error(`Chart is missing the ${graha} placement required for Gun Milan.`);
  }
  return planet;
}

/** Derive the Moon/Mars/Jupiter inputs used by the kootas and Manglik rules. */
export function buildMatchProfile(result: JyotishCalculationResult): MatchProfile {
  const moon = requirePlanet(result, 'Moon');
  const mars = requirePlanet(result, 'Mars');
  const jupiter = requirePlanet(result, 'Jupiter');
  const lagnaRashiIndex = normalizeSign(result.houses.lagnaRashiIndex);

  return {
    moonNakshatraIndex: moon.nakshatraIndex,
    moonNakshatraName: moon.nakshatraName,
    moonPada: moon.pada,
    moonRashiIndex: normalizeSign(moon.rashiIndex),
    lagnaRashiIndex,
    marsRashiIndex: normalizeSign(mars.rashiIndex),
    jupiterRashiIndex: normalizeSign(jupiter.rashiIndex),
    marsHouseFromLagna: ((normalizeSign(mars.rashiIndex) - lagnaRashiIndex + 12) % 12) + 1,
  };
}

/**
 * Manglik / Kuja assessment from the Lagna.
 *
 * Rules and parihara follow the pinned Kalimath Astrology page. Broader
 * cancellation lists (Venus reference point, sign+house exceptions) are
 * deliberately not implemented because they are unverified.
 */
export function assessManglik(
  profile: Pick<
    MatchProfile,
    'lagnaRashiIndex' | 'marsRashiIndex' | 'jupiterRashiIndex' | 'moonRashiIndex'
  >,
): ManglikAssessment {
  const lagna = normalizeSign(profile.lagnaRashiIndex);
  const mars = normalizeSign(profile.marsRashiIndex);
  const jupiter = normalizeSign(profile.jupiterRashiIndex);
  const moon = normalizeSign(profile.moonRashiIndex);
  const house = ((mars - lagna + 12) % 12) + 1;

  const severity: ManglikSeverity = MANGLIK_FULL_HOUSES.includes(house)
    ? 'full'
    : house === MANGLIK_PARTIAL_HOUSE
      ? 'partial'
      : 'none';

  const cancellations: ManglikCancellation[] = [];
  if (MARS_OWN_SIGNS.includes(mars)) cancellations.push('own_sign');
  if (mars === MARS_EXALTATION_SIGN) cancellations.push('exaltation');
  if (jupiter === mars) {
    cancellations.push('jupiter_conjunction');
  } else {
    const offsetFromJupiter = (mars - jupiter + 12) % 12;
    if (JUPITER_ASPECT_OFFSETS.includes(offsetFromJupiter)) {
      cancellations.push('jupiter_aspect');
    }
  }
  if (moon === mars) cancellations.push('moon_conjunction');

  return {
    marsHouseFromLagna: house,
    severity,
    isManglik: severity !== 'none' && cancellations.length === 0,
    cancellations,
  };
}

/* ------------------------------------------------------------------ */
/* MAIN ENTRY POINT                                                   */
/* ------------------------------------------------------------------ */

function validateProfile(profile: MatchProfile, label: string): void {
  const { moonNakshatraIndex, moonRashiIndex } = profile;
  if (!Number.isInteger(moonNakshatraIndex) || moonNakshatraIndex < 0 || moonNakshatraIndex > 26) {
    throw new Error(`${label} Moon nakshatra index must be an integer from 0 to 26.`);
  }
  if (!Number.isInteger(moonRashiIndex) || moonRashiIndex < 0 || moonRashiIndex > 11) {
    throw new Error(`${label} Moon rashi index must be an integer from 0 to 11.`);
  }
  if (!NAK_RASHI[moonNakshatraIndex].includes(moonRashiIndex)) {
    // The pinned source throws on this inconsistency; the engine computes both
    // from the same longitude, so it indicates malformed input.
    throw new Error(`${label} Moon nakshatra and rashi are inconsistent.`);
  }
}

/**
 * Compute the eight-koota Gun Milan score.
 *
 * Partner A is the groom and Partner B is the bride. The tables are
 * asymmetric, so swapping the arguments can change the result.
 */
export function matchGunMilan(
  partnerA: MatchProfile,
  partnerB: MatchProfile,
): GunMilanResult {
  validateProfile(partnerA, 'Partner A');
  validateProfile(partnerB, 'Partner B');

  const signA = normalizeSign(partnerA.moonRashiIndex);
  const signB = normalizeSign(partnerB.moonRashiIndex);
  const nakA = partnerA.moonNakshatraIndex;
  const nakB = partnerB.moonNakshatraIndex;

  const varnaA = VARNA[signA];
  const varnaB = VARNA[signB];
  const vashyaA = VASHYA[signA];
  const vashyaB = VASHYA[signB];
  const ganaA = GANA[nakA];
  const ganaB = GANA[nakB];
  const nadiA = NADI[nakA];
  const nadiB = NADI[nakB];

  const lordA = LORD[signA];
  const lordB = LORD[signB];

  // Varna
  const varnaPoints = VARNA_RANK[varnaA] <= VARNA_RANK[varnaB] ? 1 : 0;

  // Vashya
  const vashyaPoints =
    signA === signB
      ? 2
      : VASHYA_PTS[VASHYA_ORDER.indexOf(vashyaA)][VASHYA_ORDER.indexOf(vashyaB)];

  // Tara — both directions, counted inclusively.
  const taraAToB = taraPoints(nakA, nakB);
  const taraBToA = taraPoints(nakB, nakA);
  const taraScore = taraAToB + taraBToA;

  // Yoni — [bride][groom].
  const yoniPoints = YONI_PTS[YONI[nakB]][YONI[nakA]];

  // Graha Maitri — natural friendship of the sign lords.
  const maitriScore = maitriPoints(lordA, lordB);

  // Gana — [bride][groom].
  const ganaPoints = GANA_PTS[GANA_ORDER.indexOf(ganaB)][GANA_ORDER.indexOf(ganaA)];

  // Bhakoot — groom's sign counted from the bride's.
  const distance = ((signA - signB + 12) % 12) + 1;
  const bhakootDosha = BHAKOOT_DOSHA_DISTANCES.includes(distance);
  const bhakootPoints = bhakootDosha ? 0 : 7;

  // Nadi
  const nadiDosha = nadiA === nadiB;
  const nadiPoints = nadiDosha ? 0 : 8;

  const kootas: KootaScore[] = [
    { id: 'varna', points: varnaPoints, maxPoints: KOOTA_MAX_POINTS.varna },
    { id: 'vashya', points: vashyaPoints, maxPoints: KOOTA_MAX_POINTS.vashya },
    { id: 'tara', points: taraScore, maxPoints: KOOTA_MAX_POINTS.tara },
    { id: 'yoni', points: yoniPoints, maxPoints: KOOTA_MAX_POINTS.yoni },
    { id: 'grahaMaitri', points: maitriScore, maxPoints: KOOTA_MAX_POINTS.grahaMaitri },
    { id: 'gana', points: ganaPoints, maxPoints: KOOTA_MAX_POINTS.gana },
    { id: 'bhakoot', points: bhakootPoints, maxPoints: KOOTA_MAX_POINTS.bhakoot },
    { id: 'nadi', points: nadiPoints, maxPoints: KOOTA_MAX_POINTS.nadi },
  ];

  const totalPoints = kootas.reduce((sum, koota) => sum + koota.points, 0);

  // Bhakoot parihara reported by the pinned source.
  let bhakootCancellation: BhakootDoshaAssessment['cancellation'] = null;
  if (bhakootDosha) {
    if (lordA === lordB) {
      bhakootCancellation = 'same_sign_lord';
    } else if (areFriends(lordA, lordB) && !nadiDosha) {
      bhakootCancellation = 'friendly_sign_lords';
    }
  }

  // Nadi parihara reported by the pinned source.
  const nadiCancelled =
    nadiDosha && nakA === nakB && signA !== signB;

  const manglikA = assessManglik(partnerA);
  const manglikB = assessManglik(partnerB);
  const manglikStatus: ManglikMatchStatus =
    manglikA.isManglik && manglikB.isManglik
      ? 'both'
      : manglikA.isManglik || manglikB.isManglik
        ? 'one'
        : 'none';

  return {
    partnerA: {
      profile: partnerA,
      varna: varnaA,
      vashya: vashyaA,
      gana: ganaA,
      nadi: nadiA,
      signLord: PLANET_ORDER[lordA],
      manglik: manglikA,
    },
    partnerB: {
      profile: partnerB,
      varna: varnaB,
      vashya: vashyaB,
      gana: ganaB,
      nadi: nadiB,
      signLord: PLANET_ORDER[lordB],
      manglik: manglikB,
    },
    kootas,
    totalPoints,
    maxPoints: MAX_GUN_MILAN_POINTS,
    percentage: (totalPoints / MAX_GUN_MILAN_POINTS) * 100,
    tier: tierFor(totalPoints),
    doshas: {
      nadi: {
        present: nadiDosha,
        cancelled: nadiCancelled,
        cancellation: nadiCancelled ? 'same_nakshatra_different_rashi' : null,
      },
      bhakoot: {
        present: bhakootDosha,
        cancelled: bhakootCancellation !== null,
        cancellation: bhakootCancellation,
        distance,
      },
      gana: {
        low: ganaPoints <= 1,
        partnerA: ganaA,
        partnerB: ganaB,
      },
    },
    manglik: {
      partnerA: manglikA,
      partnerB: manglikB,
      status: manglikStatus,
    },
    tara: {
      partnerAToB: taraAToB,
      partnerBToA: taraBToA,
    },
  };
}
