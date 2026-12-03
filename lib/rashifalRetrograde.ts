// lib/rashifalRetrograde.ts
//
// Retrograde station + window calculations for Rashifal transit timeline.
// Reuses lib/astronomy sidereal + retrograde. No protected files edited.
//
// IMPORTANT ACCURACY NOTE:
// Station is when geocentric apparent ecliptic-longitude rate = 0.
// We only emit a station after bracketing a sign change in rate and converging
// bisection to a tolerance, and we verify direction before/after. We do NOT
// invent dates. This is not a claim of completeness; independent external
// station-time validation is still required. The existing getRetrogradeStatus
// uses a 2h probe; we reuse its signed rate and add converged root finding.

import { getSiderealPosition } from './astronomy/sidereal.js';
import { getRetrogradeStatus } from './astronomy/retrograde.js';
import type { BodyId } from './astronomy/types.js';
import type { AyanamshaMode } from './astronomy/ayanamsha.js';

const MODE: AyanamshaMode = 'lahiri';

export const STATION_RATE_TOLERANCE_DEG_PER_HOUR = 1e-7;
export const STATION_TIME_TOLERANCE_MS = 1000; // 1 second
export const MAX_STATION_ITERATIONS = 200;

export type StationType = 'direct_to_retrograde' | 'retrograde_to_direct';
export type MotionSign = 'direct' | 'retrograde' | 'stationary';

export interface StationEvent {
  body: BodyId;
  type: StationType;
  utcIso: string;
  /** Asia/Kathmandu display iso-like; fixed +05:45. */
  kathmanduDisplay: string;
  /** Rate before station (deg/hour). */
  rateBeforeDegPerHour: number;
  /** Rate after station (deg/hour). */
  rateAfterDegPerHour: number;
  siderealLongitudeDegrees: number;
}

export interface RetrogradeWindow {
  body: BodyId;
  /** Direct -> retrograde station. */
  start?: StationEvent;
  /** Retrograde -> direct station. */
  end?: StationEvent;
  /** Whether window intersects query range; caller filters. */
  startUtcIso?: string;
  endUtcIso?: string;
  /** True if we could converge both boundaries; not external validation. */
  converged: boolean;
}

const KATHMANDU_OFFSET_MS = (5 * 3600 + 45 * 60) * 1000;

function pad(n: number): string { return String(n).padStart(2, '0'); }

export function toKathmanduDisplay(utc: Date): string {
  const d = new Date(utc.getTime() + KATHMANDU_OFFSET_MS);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}+05:45`;
}

function signedDelta(a: number, b: number): number {
  let d = a - b;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

function lon(mode: AyanamshaMode, t: Date, body: BodyId): number {
  return getSiderealPosition(mode, t, body).siderealLongitudeDegrees;
}

/** Signed rate (deg/hour) using existing retrograde logic. */
export function motionRate(mode: AyanamshaMode, t: Date, body: BodyId): number {
  // Sun/Moon always direct in this engine.
  if (body === 'Sun' || body === 'Moon') return Math.abs(getRetrogradeStatus(mode, t, body).rateDegPerHour);
  return getRetrogradeStatus(mode, t, body).rateDegPerHour;
}

function motionSign(rate: number): MotionSign {
  if (Math.abs(rate) < STATION_RATE_TOLERANCE_DEG_PER_HOUR) return 'stationary';
  return rate > 0 ? 'direct' : 'retrograde';
}

function makeStation(mode: AyanamshaMode, t: Date, body: BodyId, type: StationType, before: number, after: number): StationEvent {
  return {
    body,
    type,
    utcIso: t.toISOString(),
    kathmanduDisplay: toKathmanduDisplay(t),
    rateBeforeDegPerHour: before,
    rateAfterDegPerHour: after,
    siderealLongitudeDegrees: lon(mode, t, body),
  };
}

/**
 * Find a station root inside [tLo,tHi] where rate changes sign.
 * Only called when bracket signs differ. Bisection to time tolerance.
 */
export function findStationInBracket(
  mode: AyanamshaMode,
  body: BodyId,
  tLo: Date,
  tHi: Date,
): { utc: Date; before: number; after: number; converged: boolean } | null {
  let lo = new Date(tLo.getTime());
  let hi = new Date(tHi.getTime());
  let fLo = motionRate(mode, lo, body);
  let fHi = motionRate(mode, hi, body);
  if (!(fLo === 0 || fHi === 0 || (fLo < 0) !== (fHi < 0))) return null;

  let converged = false;
  for (let i = 0; i < MAX_STATION_ITERATIONS; i++) {
    const mid = new Date((lo.getTime() + hi.getTime()) / 2);
    const fMid = motionRate(mode, mid, body);
    if (Math.abs(fMid) <= STATION_RATE_TOLERANCE_DEG_PER_HOUR) { lo = mid; converged = true; break; }
    if ((fLo < 0) !== (fMid < 0)) { hi = mid; fHi = fMid; } else { lo = mid; fLo = fMid; }
    if (hi.getTime() - lo.getTime() <= STATION_TIME_TOLERANCE_MS) { converged = true; break; }
  }
  const utc = new Date((lo.getTime() + hi.getTime()) / 2);
  const afterWindowMs = 6 * 3600 * 1000;
  const before = motionRate(mode, new Date(utc.getTime() - afterWindowMs), body);
  const after = motionRate(mode, new Date(utc.getTime() + afterWindowMs), body);
  return { utc, before, after, converged };
}

export function classifyStation(before: number, after: number): StationType | null {
  const b = motionSign(before);
  const a = motionSign(after);
  if (b === 'direct' && a === 'retrograde') return 'direct_to_retrograde';
  if (b === 'retrograde' && a === 'direct') return 'retrograde_to_direct';
  return null;
}

/**
 * Find stations in [start,end]. We scan to FIND BRACKETS then converge roots.
 * No unverified station is emitted. NOT external validation.
 *
 * NOTE: scanning is only bracket discovery; final dates are converged roots.
 * Caller must not claim completeness without independent verification.
 */
export function findStationsInRange(
  start: Date,
  end: Date,
  body: BodyId,
  mode: AyanamshaMode = MODE,
  bracketStepHours = 24,
): StationEvent[] {
  if (body === 'Sun' || body === 'Moon') return [];
  const events: StationEvent[] = [];
  const startMs = start.getTime();
  const endMs = end.getTime();
  if (endMs <= startMs) return [];

  let prevT = new Date(startMs);
  let prevRate = motionRate(mode, prevT, body);
  const stepMs = bracketStepHours * 3600 * 1000;

  for (let t = startMs + stepMs; t <= endMs; t += stepMs) {
    const curT = new Date(t);
    const curRate = motionRate(mode, curT, body);
    // bracket where rate crosses zero OR touches stationary threshold then reverses
    if ((prevRate < 0) !== (curRate < 0) || Math.abs(prevRate) <= STATION_RATE_TOLERANCE_DEG_PER_HOUR || Math.abs(curRate) <= STATION_RATE_TOLERANCE_DEG_PER_HOUR) {
      const root = findStationInBracket(mode, body, prevT, curT);
      if (root) {
        const type = classifyStation(root.before, root.after);
        if (type && root.utc.getTime() >= startMs - 1000 && root.utc.getTime() <= endMs + 1000) {
          // de-dupe
          const dup = events.some((e) => e.type === type && Math.abs(new Date(e.utcIso).getTime() - root.utc.getTime()) < 60000);
          if (!dup) events.push(makeStation(mode, root.utc, body, type, root.before, root.after));
        }
      }
    }
    prevT = curT;
    prevRate = curRate;
  }
  events.sort((a, b) => a.utcIso.localeCompare(b.utcIso));
  return events;
}

export function findRetrogradeWindows(start: Date, end: Date, body: BodyId, mode: AyanamshaMode = MODE): RetrogradeWindow[] {
  const stations = findStationsInRange(start, end, body, mode);
  const windows: RetrogradeWindow[] = [];
  let current: RetrogradeWindow | null = null;
  for (const s of stations) {
    if (s.type === 'direct_to_retrograde') {
      current = { body, start: s, startUtcIso: s.utcIso, converged: true };
    } else if (s.type === 'retrograde_to_direct') {
      if (current) {
        current.end = s;
        current.endUtcIso = s.utcIso;
        current.converged = Boolean(current.start && current.end);
        windows.push(current);
        current = null;
      } else {
        // retrograde window started before range; only end known
        windows.push({ body, end: s, endUtcIso: s.utcIso, converged: false });
      }
    }
  }
  if (current) windows.push(current); // start known; end after range
  return windows;
}

export function retrogradeAt(instant: Date, body: BodyId, mode: AyanamshaMode = MODE): MotionSign {
  if (body === 'Sun' || body === 'Moon') return 'direct';
  return motionSign(motionRate(mode, instant, body));
}
