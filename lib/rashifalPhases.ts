// lib/rashifalPhases.ts
// Relevant period phases (calculated calendar split only; no prediction).
import type { PeriodBounds } from './rashifalPeriod.js';

export type RashifalPhaseId = 'beginning' | 'middle' | 'end';
export interface RashifalPhase { id: RashifalPhaseId; startUtcIso: string; endUtcIso: string; labelEn: string; labelNe: string; }

/** Split by UTC thirds; fact-only. No claim that events occur in a phase beyond timestamp range. */
export function splitPeriodIntoPhases(period: PeriodBounds): RashifalPhase[] {
  const start = period.startUtc.getTime();
  const end = period.endUtc.getTime();
  const total = Math.max(1, end - start);
  const a = start + total / 3;
  const b = start + (2 * total) / 3;
  const iso = (ms: number) => new Date(Math.round(ms)).toISOString();
  return [
    { id: 'beginning', startUtcIso: iso(start), endUtcIso: iso(a), labelEn: 'Beginning', labelNe: 'सुरुवात' },
    { id: 'middle', startUtcIso: iso(a), endUtcIso: iso(b), labelEn: 'Middle', labelNe: 'मध्यभाग' },
    { id: 'end', startUtcIso: iso(b), endUtcIso: iso(end), labelEn: 'End', labelNe: 'अन्त्य' },
  ];
}

export function phaseForInstant(phases: RashifalPhase[], utcIso: string): RashifalPhaseId | null {
  const t = new Date(utcIso).getTime();
  for (const p of phases) if (t >= new Date(p.startUtcIso).getTime() && t <= new Date(p.endUtcIso).getTime()) return p.id;
  return null;
}
