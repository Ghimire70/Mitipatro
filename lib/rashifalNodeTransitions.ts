// lib/rashifalNodeTransitions.ts
//
// Rahu/Ketu (mean-node) sign transitions for Rashifal. Reuses lunarNodes.
// No protected files. Mean-node caveat must be shown. No true-node claim.

import { getLunarNodes, getKetu } from './astronomy/lunarNodes.js';
import { wrap360 } from './astronomy/sidereal.js';
import type { AyanamshaMode } from './astronomy/ayanamsha.js';
import type { PeriodBounds } from './rashifalPeriod.js';
import { houseFromRashi } from './rashifalTransit.js';

const MODE: AyanamshaMode = 'lahiri';
export type LunarNode = 'Rahu' | 'Ketu';
const RASHI_NAMES_EN: readonly string[] = [
  'Mesha', 'Vrisha', 'Mithun', 'Karkat', 'Simha', 'Kanya',
  'Tula', 'Vrischik', 'Dhanu', 'Makar', 'Kumbha', 'Meen',
];

export interface NodeTransition {
  body: LunarNode;
  fromRashiIndex: number;
  fromRashiName: string;
  nextRashiIndex: number;
  nextRashiName: string;
  utcIso: string;
  kathmanduDisplay: string;
  direction: 'retrograde'; // mean node regresses
  houseFromRashi: number;
  convention: 'mean-node';
}

function nodeLon(mode: AyanamshaMode, t: Date, node: LunarNode): number {
  return node === 'Rahu'
    ? getLunarNodes(mode, t).siderealLongitudeDegrees
    : getKetu(mode, t).siderealLongitudeDegrees;
}

function toKathmanduDisplay(utc: Date): string {
  const off = (5 * 3600 + 45 * 60) * 1000;
  const d = new Date(utc.getTime() + off);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}+05:45`;
}

function findNextNodeBoundary(mode: AyanamshaMode, t0: Date, node: LunarNode): { utc: Date; boundary: number } | null {
  const lon0 = wrap360(nodeLon(mode, t0, node));
  // mean node regresses; next boundary is current boundary - 30 (mod 360)
  const currentBoundary = Math.floor(lon0 / 30) * 30;
  const targetBoundary = wrap360(currentBoundary - 30);
  // solve nodeLon(t) == targetBoundary (crossing downward)
  const f = (t: Date): number => {
    let d = nodeLon(mode, t, node) - targetBoundary;
    if (d > 180) d -= 360;
    if (d <= -180) d += 360;
    return d;
  };
  let lo = new Date(t0.getTime());
  let fLo = f(lo);
  let hi = new Date(t0.getTime() + 86400000);
  let fHi = f(hi);
  // node ~19.3°/yr ~0.054°/day; 1-day steps bracket; search up to ~400 days
  let steps = 0;
  while (fLo < 0 && fHi < 0 && steps < 400) { lo = hi; fLo = fHi; hi = new Date(hi.getTime() + 86400000); fHi = f(hi); steps++; }
  // We need crossing of 0 from positive to negative for downward crossing; simplify with sign change
  let a = new Date(t0.getTime()); let fa = f(a); let b = new Date(t0.getTime() + 86400000); let fb = f(b); let s2 = 0;
  while ((fa < 0) === (fb < 0) && s2 < 400) { a = b; fa = fb; b = new Date(b.getTime() + 86400000); fb = f(b); s2++; }
  if ((fa < 0) === (fb < 0)) return null;
  for (let i = 0; i < 100; i++) {
    const mid = new Date((a.getTime() + b.getTime()) / 2); const fm = f(mid);
    if (Math.abs(fm) <= 1e-6) { a = mid; break; }
    if ((fa < 0) !== (fm < 0)) { b = mid; fb = fm; } else { a = mid; fa = fm; }
  }
  const utc = new Date((a.getTime() + b.getTime()) / 2);
  return { utc, boundary: targetBoundary };
}

export function findLunarNodeTransitions(period: PeriodBounds, node: LunarNode, rashiIndex: number, mode: AyanamshaMode = MODE): NodeTransition[] {
  const events: NodeTransition[] = [];
  const startMs = period.startUtc.getTime(); const endMs = period.endUtc.getTime();
  let cursor = new Date(startMs); const max = 60;
  for (let i = 0; i < max; i++) {
    const n = findNextNodeBoundary(mode, cursor, node);
    if (!n) break;
    const tMs = n.utc.getTime();
    if (tMs > endMs) break;
    if (tMs >= startMs && tMs <= endMs) {
      const from = wrap360(n.boundary + 30); const fromIdx = Math.floor(wrap360(from) / 30) % 12; const nextIdx = Math.floor(wrap360(n.boundary) / 30) % 12;
      events.push({
        body: node,
        fromRashiIndex: fromIdx,
        fromRashiName: RASHI_NAMES_EN[fromIdx],
        nextRashiIndex: nextIdx,
        nextRashiName: RASHI_NAMES_EN[nextIdx],
        utcIso: n.utc.toISOString(),
        kathmanduDisplay: toKathmanduDisplay(n.utc),
        direction: 'retrograde',
        houseFromRashi: houseFromRashi(rashiIndex, nextIdx),
        convention: 'mean-node',
      });
    }
    cursor = new Date(tMs + 1000);
  }
  events.sort((a, b) => a.utcIso.localeCompare(b.utcIso));
  return events;
}
