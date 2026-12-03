// lib/rashifalComparison.ts
// Calculated-facts-only comparison. No career/wealth/health/relationship claims.

import type { PeriodTransit, TransitEvent } from './rashifalTransit.js';
import type { StationEvent } from './rashifalRetrograde.js';
import type { PeriodBounds } from './rashifalPeriod.js';
import { monthlyPeriod, yearlyPeriod } from './rashifalPeriod.js';

export interface PlacementSnapshot {
  body: string;
  signIndex: number;
  houseFromRashi: number;
  direction?: string;
}

export interface PeriodComparison {
  previous: PeriodBounds;
  current: PeriodBounds;
  placementsAdded: PlacementSnapshot[];
  placementsRemoved: PlacementSnapshot[];
  placementChanges: Array<{ body: string; previousSignIndex: number; currentSignIndex: number; previousHouse: number; currentHouse: number }>;
  transitEventCountPrevious: number;
  transitEventCountCurrent: number;
  retrogradeStationsPrevious: number;
  retrogradeStationsCurrent: number;
  /** Calculated facts only. */
  notes: string[];
}

export function previousMonthlyPeriod(p: PeriodBounds): PeriodBounds {
  const m = p.bsMonth ?? 1; const y = p.bsYear;
  return m === 1 ? monthlyPeriod(y - 1, 12) : monthlyPeriod(y, m - 1);
}

export function previousYearlyPeriod(p: PeriodBounds): PeriodBounds {
  return yearlyPeriod(p.bsYear - 1);
}

function snap(p: { body: string; signIndex: number; houseFromRashi: number; direction?: string }): PlacementSnapshot {
  return { body: p.body, signIndex: p.signIndex, houseFromRashi: p.houseFromRashi, direction: p.direction };
}

export function comparePeriodTransit(
  previous: PeriodTransit,
  current: PeriodTransit,
  previousBounds: PeriodBounds,
  currentBounds: PeriodBounds,
  previousStations: StationEvent[] = [],
  currentStations: StationEvent[] = [],
): PeriodComparison {
  const prevStart = previous.atStart; const curStart = current.atStart;
  const prevBodies = new Set(prevStart.map((p) => p.body));
  const curBodies = new Set(curStart.map((p) => p.body));
  const changes: PeriodComparison['placementChanges'] = [];
  for (const cur of curStart) {
    const prev = prevStart.find((p) => p.body === cur.body);
    if (prev && (prev.signIndex !== cur.signIndex || prev.houseFromRashi !== cur.houseFromRashi)) {
      changes.push({ body: cur.body, previousSignIndex: prev.signIndex, currentSignIndex: cur.signIndex, previousHouse: prev.houseFromRashi, currentHouse: cur.houseFromRashi });
    }
  }
  return {
    previous: previousBounds,
    current: currentBounds,
    placementsAdded: curStart.filter((p) => !prevBodies.has(p.body)).map(snap),
    placementsRemoved: prevStart.filter((p) => !curBodies.has(p.body)).map(snap),
    placementChanges: changes,
    transitEventCountPrevious: previous.events.length,
    transitEventCountCurrent: current.events.length,
    retrogradeStationsPrevious: previousStations.length,
    retrogradeStationsCurrent: currentStations.length,
    notes: ['Calculated facts only. No career/wealth/health/relationship changes inferred.'],
  };
}
