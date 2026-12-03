// lib/rashifalInterpretationRules.ts
// Approved fact-only rulebook. No traditional effects; no source-invented claims.
import type { RuleDefinition } from './rashifalInterpretation.js';

const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'] as const;
const baseRequired = [
  { name: 'siderealLongitude', available: true, source: 'getSiderealPosition' },
  { name: 'selectedChandraRashi', available: true, source: 'RASHIS + houseFromRashi' },
  { name: 'period', available: true, source: 'PeriodBounds' },
];

export const FACT_ONLY_RULEBOOK: RuleDefinition[] = [
  {
    ruleId: 'FACT-PH-AT-START', version: 1, status: 'approved', sourceClass: 'implementation-assumption', citations: [],
    appliesTo: { planets: [...PLANETS], period: 'monthly', phase: 'full-period' }, requiredFacts: baseRequired,
    condition: 'PlanetSign at period.startUtc; selectedRashi known', effect: 'neutral', categories: ['important'], priorityTier: 'T3',
    outputTemplate: '{planet} in {transitRashi}; house {houseFromRashi} from selected Rashi; atStart', interpretationLabel: 'calculated-fact', disclaimer: 'Calculated fact only; no prediction.',
  },
  {
    ruleId: 'FACT-PH-AT-END', version: 1, status: 'approved', sourceClass: 'implementation-assumption', citations: [],
    appliesTo: { planets: [...PLANETS], period: 'yearly', phase: 'full-period' }, requiredFacts: baseRequired,
    condition: 'PlanetSign at period.endUtc; selectedRashi known', effect: 'neutral', categories: ['important'], priorityTier: 'T3',
    outputTemplate: '{planet} in {transitRashi}; house {houseFromRashi} from selected Rashi; atEnd', interpretationLabel: 'calculated-fact', disclaimer: 'Calculated fact only; no prediction.',
  },
  {
    ruleId: 'FACT-SIGN-TRANSITION', version: 1, status: 'approved', sourceClass: 'implementation-assumption', citations: [],
    appliesTo: { planets: ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'], period: 'monthly' }, requiredFacts: [...baseRequired, { name: 'findPlanetaryTransition', available: true, source: 'lib/astronomy/planetaryTransitions' }],
    condition: 'TransitEvent inside PeriodBounds', effect: 'neutral', categories: ['important'], priorityTier: 'T1',
    outputTemplate: '{planet} {fromRashi}->{nextRashi}; {direction}; {kathmanduDisplay}; house {houseFromRashi}', interpretationLabel: 'calculated-fact', disclaimer: 'Sign transition fact only; no auspicious inference.',
  },
  {
    ruleId: 'FACT-RETROGRADE-STATION', version: 1, status: 'approved', sourceClass: 'implementation-assumption', citations: [],
    appliesTo: { planets: ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'], period: 'yearly' }, requiredFacts: [...baseRequired, { name: 'findStationsInRange', available: true, source: 'lib/rashifalRetrograde' }],
    condition: 'StationEvent converged; no completeness claim', effect: 'neutral', categories: ['important'], priorityTier: 'T1',
    outputTemplate: '{planet} {type}; {kathmanduDisplay}; house {houseFromRashi}', interpretationLabel: 'calculated-fact', disclaimer: 'Retrograde station fact only; not automatically negative; not externally validated.',
  },
  {
    ruleId: 'FACT-RAHU-SIGN-TRANSITION', version: 1, status: 'approved', sourceClass: 'implementation-assumption', citations: [],
    appliesTo: { planets: ['Rahu'], period: 'yearly' }, requiredFacts: [...baseRequired, { name: 'findLunarNodeTransitions', available: true, source: 'lib/rashifalNodeTransitions' }],
    condition: 'Rahu mean-node sign transition inside PeriodBounds', effect: 'neutral', categories: ['important'], priorityTier: 'T1',
    outputTemplate: 'Rahu mean-node {fromRashiName}->{nextRashiName}; house {houseFromRashi}', interpretationLabel: 'calculated-fact', disclaimer: 'Mean-node fact only; no true-node/scientific prediction.',
  },
  {
    ruleId: 'FACT-KETU-SIGN-TRANSITION', version: 1, status: 'approved', sourceClass: 'implementation-assumption', citations: [],
    appliesTo: { planets: ['Ketu'], period: 'yearly' }, requiredFacts: [...baseRequired, { name: 'findLunarNodeTransitions', available: true, source: 'lib/rashifalNodeTransitions' }],
    condition: 'Ketu mean-node sign transition inside PeriodBounds', effect: 'neutral', categories: ['important'], priorityTier: 'T1',
    outputTemplate: 'Ketu mean-node {fromRashiName}->{nextRashiName}; house {houseFromRashi}', interpretationLabel: 'calculated-fact', disclaimer: 'Mean-node fact only; no true-node/scientific prediction.',
  },
  {
    ruleId: 'FACT-PERIOD-COMPARISON', version: 1, status: 'approved', sourceClass: 'implementation-assumption', citations: [],
    appliesTo: { planets: [...PLANETS], period: 'monthly', phase: 'full-period' }, requiredFacts: [...baseRequired, { name: 'comparePeriodTransit', available: true, source: 'lib/rashifalComparison' }],
    condition: 'Previous + current supported period calculated facts', effect: 'neutral', categories: ['important'], priorityTier: 'T4',
    outputTemplate: 'counts/changes facts only; no career/wealth/health/relationship changes inferred', interpretationLabel: 'calculated-fact', disclaimer: 'Comparison facts only.',
  },
];

export function getFactOnlyRulebook(): RuleDefinition[] { return FACT_ONLY_RULEBOOK; }
