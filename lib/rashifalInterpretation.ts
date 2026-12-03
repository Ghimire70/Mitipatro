// lib/rashifalInterpretation.ts
//
// FACT-ONLY interpretation layer (approved scope).
// - No traditional interpretation yet.
// - No favorable/challenging / auspicious / inauspicious classification.
// - No Vedha / Shadbala / natal chart / Dasha / scientific claim.
// - effect is ALWAYS 'neutral'; interpretationLabel is 'calculated-fact'.
// - Reuses existing calculated facts; does NOT redesign astronomy.

import { RASHIS } from './rashifal.js';
import { houseFromRashi, type PeriodTransit, type TransitEvent } from './rashifalTransit.js';
import type { StationEvent } from './rashifalRetrograde.js';
import type { NodeTransition } from './rashifalNodeTransitions.js';
import type { PeriodBounds } from './rashifalPeriod.js';
import type { PeriodComparison } from './rashifalComparison.js';

export type RashifalPlanet = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn' | 'Rahu' | 'Ketu';
export type RuleStatus = 'approved' | 'pending' | 'unverified' | 'unsupported';
export type SourceClass = 'classical-source' | 'implementation-assumption' | 'modern-popular' | 'unverified';
export type Category = 'overall' | 'career' | 'finance' | 'love' | 'family' | 'health' | 'education' | 'important';
export type Effect = 'supportive' | 'challenging' | 'mixed' | 'neutral';
export type PriorityTier = 'T1' | 'T2' | 'T3' | 'T4' | 'T5';
export type Phase = 'full-period' | 'beginning' | 'middle' | 'end' | 'segment';
export type Confidence = 'high' | 'medium' | 'low' | 'insufficient';
export type InterpretationLabel = 'calculated-fact' | 'traditional-interpretation' | 'MitiPatro-assumption';

export interface Citation {
  sourceId?: string;
  sourceName?: string;
  chapter?: string;
  verse?: string;
  edition?: string;
  translation?: string;
  url?: string;
  verifiedOn?: string;
  status?: 'verified' | 'secondary' | 'unverified' | 'not-found';
  note?: string;
}

export interface RequiredFact { name: string; available: boolean; source: string; }

export interface RuleDefinition {
  ruleId: string;
  version: number;
  status: RuleStatus;
  sourceClass: SourceClass;
  citations: Citation[];
  appliesTo: { planets: RashifalPlanet[]; houses?: number[]; rashis?: number[]; period: 'monthly' | 'yearly' | 'daily'; phase?: Phase };
  requiredFacts: RequiredFact[];
  condition: string;
  /** Fact-only implementation always uses neutral. */
  effect: 'neutral';
  categories: Category[];
  priorityTier: PriorityTier;
  conflicts?: string[];
  exceptions?: string[];
  outputTemplate: string;
  interpretationLabel: 'calculated-fact';
  disclaimer: string;
}

export interface RuleHit {
  ruleId: string;
  version: number;
  status: RuleStatus;
  sourceClass: SourceClass;
  citations: Citation[];
  planet: RashifalPlanet;
  transitRashiIndex: number;
  transitRashiName: string;
  houseFromRashi: number;
  phase: Phase;
  eventIds: string[];
  sourceFacts: unknown[];
  category: Category;
  /** Fact-only: never supportive/challenging/mixed. */
  effect: 'neutral';
  confidence: Confidence;
  interpretationLabel: 'calculated-fact';
  explanation: {
    planet: string;
    transitRashi: string;
    houseFromRashi: number;
    astronomicalFacts: string[];
    /** No traditional interpretation in approved fact-only mode. */
    traditionalInterpretation?: undefined;
    calculationRule: string;
    sourceCitation?: Citation;
    traditionDependent: false;
    missingFacts: string[];
  };
  disclaimer: string;
}

export interface FactOnlyInterpretation {
  mode: 'fact-only';
  period: PeriodBounds;
  rashiIndex: number;
  hits: RuleHit[];
  /** No prediction/narrative. */
  generatedPrediction: false;
  auspicious: false;
  favorableChallenging: false;
  notes: string[];
}

export const FACT_ONLY_DISCLAIMER =
  'Calculated astronomical fact only; not a traditional prediction, not auspicious/inauspicious, not scientifically validated, not official, not medical/legal/financial advice.';

export const FACT_ONLY_NOTES = [
  FACT_ONLY_DISCLAIMER,
  'Traditional interpretation deferred until source + rule verification.',
  'No Vedha / Shadbala / natal chart / Dasha applied.',
] as const;

function rashiName(index: number): string { return RASHIS[((index % 12) + 12) % 12]?.nameEn ?? String(index); }

function hitBase(ruleId: string, planet: RashifalPlanet, transitRashiIndex: number, house: number, eventIds: string[], sourceFacts: unknown[], astronomicalFacts: string[], calculationRule: string, period: PeriodBounds): RuleHit {
  return {
    ruleId,
    version: 1,
    status: 'approved',
    sourceClass: 'implementation-assumption',
    citations: [],
    planet,
    transitRashiIndex,
    transitRashiName: rashiName(transitRashiIndex),
    houseFromRashi: house,
    phase: 'full-period',
    eventIds,
    sourceFacts,
    category: 'important',
    effect: 'neutral',
    confidence: 'high',
    interpretationLabel: 'calculated-fact',
    explanation: {
      planet,
      transitRashi: rashiName(transitRashiIndex),
      houseFromRashi: house,
      astronomicalFacts,
      calculationRule,
      traditionDependent: false,
      missingFacts: [],
    },
    disclaimer: FACT_ONLY_DISCLAIMER,
  };
}

function periodHit(period: PeriodBounds, rashiIndex: number, p: { body: string; signIndex: number; siderealLongitudeDegrees: number; houseFromRashi: number; direction?: string }, ruleId: string, label: string): RuleHit {
  const planet = p.body as RashifalPlanet;
  const house = houseFromRashi(rashiIndex, p.signIndex);
  return hitBase(
    ruleId, planet, p.signIndex, house, [label], [p], [
      `${planet} sidereal transit Rashi=${rashiName(p.signIndex)}`,
      `siderealLongitude=${p.siderealLongitudeDegrees}`,
      `houseFromSelectedRashi=${house}`,
      `direction=${p.direction ?? 'n/a'}`,
      `period=${period.kind}:${period.bsStart.year}-${period.bsStart.month}-${period.bsStart.day}..${period.bsEnd.year}-${period.bsEnd.month}-${period.bsEnd.day}`,
    ], 'existing getSiderealPosition + houseFromRashi', period,
  );
}

export function hitsFromPeriodTransit(transit: PeriodTransit): RuleHit[] {
  const out: RuleHit[] = [];
  const r = transit.rashiIndex;
  for (const p of transit.atStart) out.push(periodHit(transit.period, r, p, 'FACT-PH-AT-START', 'atStart'));
  for (const p of transit.atEnd) out.push(periodHit(transit.period, r, p, 'FACT-PH-AT-END', 'atEnd'));

  for (const e of transit.events) out.push(eventHit(transit.period, r, e));
  // nodes at start from existing lunarNodesAtStart
  const n = transit.lunarNodesAtStart;
  out.push(hitBase('FACT-RAHU-NODE-AT-START', 'Rahu', n.rahuSignIndex, n.rahuHouseFromRashi, ['lunarNodesAtStart'], [n], [`Rahu mean-node Rashi=${rashiName(n.rahuSignIndex)}`, `houseFromSelectedRashi=${n.rahuHouseFromRashi}`, 'convention=mean-node', 'not true-node', 'not scientific influence'], 'getLunarNodes + houseFromRashi', transit.period));
  out.push(hitBase('FACT-KETU-NODE-AT-START', 'Ketu', n.ketuSignIndex, n.ketuHouseFromRashi, ['lunarNodesAtStart'], [n], [`Ketu mean-node Rashi=${rashiName(n.ketuSignIndex)}`, `houseFromSelectedRashi=${n.ketuHouseFromRashi}`, 'convention=mean-node', 'Ketu=Rahu+180', 'not true-node', 'not scientific influence'], 'getKetu + houseFromRashi', transit.period));
  return out;
}

export function eventHit(period: PeriodBounds, rashiIndex: number, e: TransitEvent): RuleHit {
  const house = houseFromRashi(rashiIndex, e.nextRashiIndex);
  return hitBase('FACT-SIGN-TRANSITION', e.body, e.nextRashiIndex, house, [e.utcIso], [e], [
    `${e.body} sign transition ${rashiName(e.fromRashiIndex)} -> ${rashiName(e.nextRashiIndex)}`,
    `direction=${e.direction}`,
    `utc=${e.utcIso}`,
    `kathmandu=${e.kathmanduDisplay}`,
    `houseFromSelectedRashi=${house}`,
  ], 'findPlanetaryTransition + houseFromRashi', period);
}

export function stationHit(period: PeriodBounds, rashiIndex: number, s: StationEvent): RuleHit {
  const signIndex = Math.floor((((s.siderealLongitudeDegrees % 360) + 360) % 360) / 30);
  const house = houseFromRashi(rashiIndex, signIndex);
  return hitBase('FACT-RETROGRADE-STATION', s.body, signIndex, house, [s.utcIso], [s], [
    `${s.body} station=${s.type}`,
    `utc=${s.utcIso}`,
    `kathmandu=${s.kathmanduDisplay}`,
    `siderealLongitude=${s.siderealLongitudeDegrees}`,
    `rateBefore=${s.rateBeforeDegPerHour}`,
    `rateAfter=${s.rateAfterDegPerHour}`,
    `houseFromSelectedRashi=${house}`,
    'retrograde not automatically negative; no auspicious inference',
  ], 'findStationsInRange + converged root + houseFromRashi', period);
}

export function nodeTransitionHit(period: PeriodBounds, rashiIndex: number, n: NodeTransition): RuleHit {
  return hitBase(n.body === 'Rahu' ? 'FACT-RAHU-SIGN-TRANSITION' : 'FACT-KETU-SIGN-TRANSITION', n.body, n.nextRashiIndex, n.houseFromRashi, [n.utcIso], [n], [
    `${n.body} mean-node sign transition ${n.fromRashiName} -> ${n.nextRashiName}`,
    `direction=${n.direction}`,
    `utc=${n.utcIso}`,
    `kathmandu=${n.kathmanduDisplay}`,
    `houseFromSelectedRashi=${n.houseFromRashi}`,
    'convention=mean-node',
    'not true-node',
    'not scientific influence',
  ], 'findLunarNodeTransitions + houseFromRashi', period);
}

export function comparisonHit(period: PeriodBounds, rashiIndex: number, c: PeriodComparison): RuleHit {
  return hitBase('FACT-PERIOD-COMPARISON', 'Moon', rashiIndex, 1, ['previous', 'current'], [c], [
    `placementChanges=${c.placementChanges.length}`,
    `transitEventCountPrevious=${c.transitEventCountPrevious}`,
    `transitEventCountCurrent=${c.transitEventCountCurrent}`,
    `retrogradeStationsPrevious=${c.retrogradeStationsPrevious}`,
    `retrogradeStationsCurrent=${c.retrogradeStationsCurrent}`,
    'calculated facts only; no career/wealth/health/relationship changes inferred',
  ], 'comparePeriodTransit', period);
}

export function buildFactOnlyInterpretation(transit: PeriodTransit, stations: StationEvent[] = [], nodes: NodeTransition[] = [], comparison?: PeriodComparison): FactOnlyInterpretation {
  const hits = hitsFromPeriodTransit(transit);
  for (const s of stations) hits.push(stationHit(transit.period, transit.rashiIndex, s));
  for (const n of nodes) hits.push(nodeTransitionHit(transit.period, transit.rashiIndex, n));
  if (comparison) hits.push(comparisonHit(transit.period, transit.rashiIndex, comparison));
  hits.sort((a, b) => a.ruleId.localeCompare(b.ruleId) || a.planet.localeCompare(b.planet) || (a.eventIds[0] ?? '').localeCompare(b.eventIds[0] ?? ''));
  return { mode: 'fact-only', period: transit.period, rashiIndex: transit.rashiIndex, hits, generatedPrediction: false, auspicious: false, favorableChallenging: false, notes: [...FACT_ONLY_NOTES] };
}
