// lib/rashifalTransit.ts
//
// Deterministic TRANSIT FACTS for Monthly/Yearly Rashifal. No narrative text.
// No protected files edited. Reuses lib/astronomy sidereal + transit modules.
//
// SOURCES: existing sidereal/Lahiri engine; method labels are MitiPatro
// conventions, NOT official astrological authority; NOT independently validated.

import { getSiderealPosition, wrap360 } from './astronomy/sidereal.js';
import type { BodyId } from './astronomy/types.js';
import type { AyanamshaMode } from './astronomy/ayanamsha.js';
import { findPlanetaryTransition, type PlanetaryTransition } from './astronomy/planetaryTransitions.js';
import { getRetrogradeStatus } from './astronomy/retrograde.js';
import { getLunarNodes, getKetu } from './astronomy/lunarNodes.js';
import type { PeriodBounds } from './rashifalPeriod.js';

const MODE: AyanamshaMode = 'lahiri';

export const TRANSIT_BODIES: readonly BodyId[] = [
  'Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn',
];

/** Bodies treated as slow drivers for monthly/yearly (Moon excluded as predictor). */
export const SLOW_DRIVERS: readonly BodyId[] = ['Saturn', 'Jupiter', 'Mars', 'Venus', 'Sun', 'Mercury'];

export interface PlanetSign {
  body: BodyId | 'Rahu' | 'Ketu';
  siderealLongitudeDegrees: number;
  signIndex: number; // 0..11
  signName: string; // english
  /** House from selected Rashi (1..12). */
  houseFromRashi: number;
  direction?: 'direct' | 'retrograde' | 'stationary';
}

export interface TransitEvent {
  body: BodyId;
  direction: 'prograde' | 'retrograde';
  fromRashiIndex: number;
  nextRashiIndex: number;
  nextRashiName: string;
  boundaryDegrees: number;
  utcIso: string;
  kathmanduDisplay: string;
}

export interface LunarNodeInfo {
  rahuSignIndex: number;
  ketuSignIndex: number;
  rahuHouseFromRashi: number;
  ketuHouseFromRashi: number;
  convention: 'mean-node';
}

export interface PeriodTransit {
  period: PeriodBounds;
  rashiIndex: number; // selected Chandra Rashi 0..11
  /** Positions at period start (NPT midnight). */
  atStart: PlanetSign[];
  /** Positions at period end (end NPT day). */
  atEnd: PlanetSign[];
  /** Sign ingress/egress events inside period. */
  events: TransitEvent[];
  /** Rahu/Ketu mean-node info at period start. */
  lunarNodesAtStart: LunarNodeInfo;
  /** Simple daily-scan retrograde presence counts (not station times). */
  retrogradeScan?: Record<string, number>;
}

const RASHI_NAMES_EN: readonly string[] = [
  'Mesha', 'Vrisha', 'Mithun', 'Karkat', 'Simha', 'Kanya',
  'Tula', 'Vrischik', 'Dhanu', 'Makar', 'Kumbha', 'Meen',
];

export function houseFromRashi(selectedRashiIndex: number, signIndex: number): number {
  const sel = ((selectedRashiIndex % 12) + 12) % 12;
  const sig = ((signIndex % 12) + 12) % 12;
  return ((sig - sel + 12) % 12) + 1;
}

function signIndexOf(lon: number): number {
  return Math.floor(wrap360(lon) / 30);
}

function planetSign(body: BodyId, instant: Date, rashiIndex: number): PlanetSign {
  const lon = wrap360(getSiderealPosition(MODE, instant, body).siderealLongitudeDegrees);
  const signIndex = signIndexOf(lon);
  let direction: PlanetSign['direction'];
  if (body !== 'Sun' && body !== 'Moon') {
    direction = getRetrogradeStatus(MODE, instant, body).direction;
  } else {
    direction = 'direct';
  }
  return {
    body,
    siderealLongitudeDegrees: lon,
    signIndex,
    signName: RASHI_NAMES_EN[signIndex],
    houseFromRashi: houseFromRashi(rashiIndex, signIndex),
    direction,
  };
}

function nodeInfo(instant: Date, rashiIndex: number): LunarNodeInfo {
  const rahu = getLunarNodes(MODE, instant);
  const ketu = getKetu(MODE, instant);
  return {
    rahuSignIndex: rahu.rashiIndex,
    ketuSignIndex: ketu.rashiIndex,
    rahuHouseFromRashi: houseFromRashi(rashiIndex, rahu.rashiIndex),
    ketuHouseFromRashi: houseFromRashi(rashiIndex, ketu.rashiIndex),
    convention: 'mean-node',
  };
}

function toEvent(t: PlanetaryTransition): TransitEvent {
  return {
    body: t.body,
    direction: t.direction,
    fromRashiIndex: t.fromRashiIndex,
    nextRashiIndex: t.nextRashiIndex,
    nextRashiName: t.nextRashiName,
    boundaryDegrees: t.targetRashiBoundaryDegrees,
    utcIso: t.utcInstant.toISOString(),
    kathmanduDisplay: t.kathmanduDisplay,
  };
}

function collectEvents(period: PeriodBounds, body: BodyId): TransitEvent[] {
  const events: TransitEvent[] = [];
  const startMs = period.startUtc.getTime();
  const endMs = period.endUtc.getTime();
  let cursor = new Date(startMs);
  const maxEvents = 120;
  for (let i = 0; i < maxEvents; i++) {
    let t: PlanetaryTransition;
    try {
      t = findPlanetaryTransition(MODE, cursor, body);
    } catch {
      break;
    }
    const tMs = t.utcInstant.getTime();
    if (tMs > endMs) break;
    if (tMs >= startMs && tMs <= endMs) {
      events.push(toEvent(t));
    }
    cursor = new Date(tMs + 1000); // advance 1s to avoid same root
    if (cursor.getTime() <= tMs) cursor = new Date(tMs + 60000);
  }
  return events;
}

export function computePeriodTransit(period: PeriodBounds, rashiIndex: number): PeriodTransit {
  const sel = ((rashiIndex % 12) + 12) % 12;
  const start = period.startUtc;
  const end = period.endUtc;

  const atStart = TRANSIT_BODIES.map((b) => planetSign(b, start, sel));
  const atEnd = TRANSIT_BODIES.map((b) => planetSign(b, end, sel));

  const events: TransitEvent[] = [];
  for (const body of TRANSIT_BODIES) {
    events.push(...collectEvents(period, body));
  }
  events.sort((a, b) => a.utcIso.localeCompare(b.utcIso));

  return {
    period,
    rashiIndex: sel,
    atStart,
    atEnd,
    events,
    lunarNodesAtStart: nodeInfo(start, sel),
  };
}
