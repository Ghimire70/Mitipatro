import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, type TranslationKey } from '../../contexts/LocaleContext';
import { RASHIS, getRashiById } from '../../lib/rashifal';
import { monthlyPeriod, yearlyPeriod, currentBsMonth, type PeriodBounds } from '../../lib/rashifalPeriod';
import { computePeriodTransit, type TransitEvent } from '../../lib/rashifalTransit';
import { findRetrogradeWindows, type StationEvent, type RetrogradeWindow } from '../../lib/rashifalRetrograde';
import { findLunarNodeTransitions, type NodeTransition } from '../../lib/rashifalNodeTransitions';
import { formatTransitionDate } from '../../lib/rashifalEventFormat';
import { previousMonthlyPeriod, previousYearlyPeriod, comparePeriodTransit } from '../../lib/rashifalComparison';
import { isArchivePeriodSupported } from '../../lib/rashifalArchive';
import { buildFactOnlyInterpretation } from '../../lib/rashifalInterpretation';
import { splitPeriodIntoPhases, phaseForInstant, type RashifalPhase } from '../../lib/rashifalPhases';

export type PeriodicKind = 'monthly' | 'yearly';

type TimelineItem = { kind: 'sign' | 'station' | 'node'; body: string; utcIso: string; kathmanduDisplay: string; title: string; house: number };

const PLANET_NAME_KEYS: Record<string, TranslationKey> = {
  Sun: 'routes.grahaNames.sun',
  Moon: 'routes.grahaNames.moon',
  Mars: 'routes.grahaNames.mars',
  Mercury: 'routes.grahaNames.mercury',
  Jupiter: 'routes.grahaNames.jupiter',
  Venus: 'routes.grahaNames.venus',
  Saturn: 'routes.grahaNames.saturn',
};

function planetName(body: string, t: (key: TranslationKey) => string): string {
  const key = PLANET_NAME_KEYS[body];
  return key ? t(key) : body;
}

export const RashifalPeriodicPanel: React.FC<{
  kind: PeriodicKind;
  rashiId?: string;
  bsYear?: number;
  bsMonth?: number;
  nowMs?: number;
  onNavigate: (path: string) => void;
}> = ({ kind, rashiId, bsYear, bsMonth, nowMs, onNavigate }) => {
  const { locale, t } = useLocale();
  const rashi = (rashiId && getRashiById(rashiId)) || RASHIS[0];
  const cur = currentBsMonth(nowMs);

  const initialYear = bsYear ?? cur.year;
  const initialMonth = bsMonth ?? cur.month;
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [selectedRashi, setSelectedRashi] = useState(rashi.id);

  useEffect(() => { setYear(bsYear ?? cur.year); }, [bsYear, cur.year]);
  useEffect(() => { setMonth(bsMonth ?? cur.month); }, [bsMonth, cur.month]);
  useEffect(() => { setSelectedRashi(rashi.id); }, [rashi.id]);

  const activeRashi = getRashiById(selectedRashi) || rashi;
  const activeIndex = activeRashi.order - 1;

  const period: PeriodBounds | null = useMemo(() => {
    try {
      const p = kind === 'monthly' ? monthlyPeriod(year, month) : yearlyPeriod(year);
      return isArchivePeriodSupported(kind, p.bsYear, p.bsMonth) ? p : null;
    } catch { return null; }
  }, [kind, year, month]);

  const transit = useMemo(() => (period ? computePeriodTransit(period, activeIndex) : null), [period, activeIndex]);

  const retrogradeWindows = useMemo(() => {
    if (!period) return [] as RetrogradeWindow[];
    const bodies = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] as const;
    const out: RetrogradeWindow[] = [];
    for (const b of bodies) out.push(...findRetrogradeWindows(period.startUtc, period.endUtc, b));
    return out;
  }, [period]);

  const stations = useMemo(() => {
    const out: StationEvent[] = [];
    for (const w of retrogradeWindows) { if (w.start) out.push(w.start); if (w.end) out.push(w.end); }
    return out.sort((a, b) => a.utcIso.localeCompare(b.utcIso));
  }, [retrogradeWindows]);

  const nodeEvents = useMemo(() => {
    if (!period) return [] as NodeTransition[];
    return [...findLunarNodeTransitions(period, 'Rahu', activeIndex), ...findLunarNodeTransitions(period, 'Ketu', activeIndex)]
      .sort((a, b) => a.utcIso.localeCompare(b.utcIso));
  }, [period, activeIndex]);

  const comparison = useMemo(() => {
    if (!period || !transit) return null;
    const prevBounds = kind === 'monthly' ? previousMonthlyPeriod(period) : previousYearlyPeriod(period);
    try {
      const prev = computePeriodTransit(prevBounds, activeIndex);
      const bodies = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] as const;
      const prevStations: StationEvent[] = [];
      const curStations: StationEvent[] = [];
      for (const b of bodies) {
        prevStations.push(...findRetrogradeWindows(prevBounds.startUtc, prevBounds.endUtc, b).flatMap((w) => [w.start, w.end].filter(Boolean) as StationEvent[]));
        curStations.push(...findRetrogradeWindows(period.startUtc, period.endUtc, b).flatMap((w) => [w.start, w.end].filter(Boolean) as StationEvent[]));
      }
      return comparePeriodTransit(prev, transit, prevBounds, period, prevStations, curStations);
    } catch { return null; }
  }, [period, transit, kind, activeIndex]);

  const factOnly = useMemo(
    () => (transit ? buildFactOnlyInterpretation(transit, stations, nodeEvents, comparison ?? undefined) : null),
    [transit, stations, nodeEvents, comparison],
  );

  const phases = useMemo(() => (period ? splitPeriodIntoPhases(period) : []), [period]);

  const rashiName = (index: number): string => {
    const meta = RASHIS[((index % 12) + 12) % 12];
    if (!meta) return '';
    return locale === 'ne' ? meta.nameNe : meta.nameEn;
  };

  const directionLabel = (value?: string): string => {
    switch (value) {
      case 'retrograde': return t('routes.rashifalPeriodic.retrograde');
      case 'stationary': return t('routes.rashifalPeriodic.stationary');
      case 'direct': return t('routes.rashifalPeriodic.direct');
      case 'prograde': return t('routes.rashifalPeriodic.prograde');
      default: return t('common.notAvailable');
    }
  };

  const stationTypeLabel = (type: StationEvent['type']): string =>
    type === 'direct_to_retrograde'
      ? t('routes.rashifalPeriodic.stationDirectToRetrograde')
      : t('routes.rashifalPeriodic.stationRetrogradeToDirect');

  const nodeLabel = (body: string): string =>
    body === 'Rahu'
      ? t('routes.rashifalPeriodic.rahu')
      : body === 'Ketu'
        ? t('routes.rashifalPeriodic.ketu')
        : body;

  if (!period || !transit || !factOnly) {
    return (
      <section className="mt-6 min-w-0 max-w-full overflow-hidden rounded-xl border border-[#E9DED7] bg-[#F8F3ED] p-5 shadow-xs sm:p-6" role="status">
        <p className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalUnavailable')}</p>
        <p className="mt-2 text-xs leading-5 text-[#514541]">{t('routes.rashifalPeriodic.factOnlyDisclaimer')}</p>
        <p className="mt-2 text-xs text-[#514541]">{t('routes.rashifalPeriodic.noUnsupportedPeriod')}</p>
      </section>
    );
  }

  const label = locale === 'ne' ? period.labelNe : period.labelEn;
  const adRange = `${period.adStart.year}-${String(period.adStart.month).padStart(2, '0')}-${String(period.adStart.day).padStart(2, '0')} → ${period.adEnd.year}-${String(period.adEnd.month).padStart(2, '0')}-${String(period.adEnd.day).padStart(2, '0')}`;
  const bsRange = `${period.bsStart.year}-${period.bsStart.month}-${period.bsStart.day} → ${period.bsEnd.year}-${period.bsEnd.month}-${period.bsEnd.day}`;

  const timeline: TimelineItem[] = [
    ...transit.events.map((e) => ({ kind: 'sign' as const, body: e.body, utcIso: e.utcIso, kathmanduDisplay: e.kathmanduDisplay, title: `${planetName(e.body, t)} ${rashiName(e.fromRashiIndex)} → ${rashiName(e.nextRashiIndex)} (${directionLabel(e.direction)})`, house: houseFromRashi(activeIndex, e.nextRashiIndex) })),
    ...stations.map((s) => ({ kind: 'station' as const, body: s.body, utcIso: s.utcIso, kathmanduDisplay: s.kathmanduDisplay, title: `${planetName(s.body, t)} ${stationTypeLabel(s.type)}`, house: 0 })),
    ...nodeEvents.map((n) => ({ kind: 'node' as const, body: n.body, utcIso: n.utcIso, kathmanduDisplay: n.kathmanduDisplay, title: `${nodeLabel(n.body)} ${rashiName(n.fromRashiIndex)} → ${rashiName(n.nextRashiIndex)} ${t('routes.rashifalPeriodic.meanNode')}`, house: n.houseFromRashi })),
  ].sort((a, b) => a.utcIso.localeCompare(b.utcIso));

  return (
    <section className="surface-raised mt-6 min-w-0 max-w-full overflow-hidden p-4 sm:p-6" aria-labelledby="rashifal-transit-heading">
      <header className="border-b border-[#E9DED7] pb-4">
        <h2 id="rashifal-transit-heading" className="font-display text-2xl font-bold text-[#241D1B]">{t('routes.rashifalTransitTitle')}</h2>
        <p className="mt-1 text-sm text-[#514541] break-words">{label} · {locale === 'ne' ? activeRashi.nameNe : activeRashi.nameEn} · {t('routes.rashifalCalculatedFacts')}</p>
        <p className="mt-1 text-xs text-[#514541] break-words">{t('routes.rashifalPeriodic.bs')} {bsRange} · {t('routes.rashifalPeriodic.ad')} {adRange} · {t('routes.rashifalPeriodic.asiaKathmandu')} · {t('routes.rashifalPeriodic.lahiri')} · {t('routes.rashifalPeriodic.chandraRashiHouse')} {houseFromRashi(activeIndex, activeIndex)}</p>
      </header>

      <div className="mt-4 rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-3" aria-label={t('routes.rashifalPeriodic.factOnlyStatus')}>
        <p className="text-xs font-semibold text-[#241D1B]">{t('routes.rashifalNoPrediction')}</p>
        <ul className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-[#514541]" aria-label={t('routes.rashifalPeriodic.calculatedFactMode')}>
          <li className="rounded-full border border-[#E9DED7] bg-[#FFFFFF] px-2 py-1">{t('routes.rashifalPeriodic.effectNeutral')}</li>
          <li className="rounded-full border border-[#E9DED7] bg-[#FFFFFF] px-2 py-1">{t('routes.rashifalPeriodic.interpretationLabelCalculatedFact')}</li>
          <li className="rounded-full border border-[#E9DED7] bg-[#FFFFFF] px-2 py-1">{t('routes.rashifalPeriodic.mode')} {t('routes.rashifalPeriodic.modeFactOnly')}</li>
          <li className="rounded-full border border-[#E9DED7] bg-[#FFFFFF] px-2 py-1">{t('routes.rashifalPeriodic.noClassificationAdded')}</li>
          <li className="rounded-full border border-[#E9DED7] bg-[#FFFFFF] px-2 py-1">{t('routes.rashifalPeriodic.noVedhaShadbalaNatalDasha')}</li>
          <li className="rounded-full border border-[#E9DED7] bg-[#FFFFFF] px-2 py-1">{t('routes.rashifalPeriodic.traditionalInterpretationDeferred')}</li>
        </ul>
        <p className="mt-2 text-xs leading-5 text-[#514541]">{t('routes.rashifalPeriodic.factOnlyDisclaimer')}</p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-xs font-semibold text-[#514541]">{t('kundali.bsYear')}
          <input type="number" value={year} onChange={(e) => { const y = Number(e.target.value); setYear(y); onNavigate(kind === 'monthly' ? `/rashifal/monthly/${y}/${month}/${selectedRashi}` : `/rashifal/yearly/${y}/${selectedRashi}`); }} className="mt-1 h-10 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-2 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30" />
        </label>
        {kind === 'monthly' && (
          <label className="text-xs font-semibold text-[#514541]">{t('kundali.bsMonth')}
            <input type="number" min={1} max={12} value={month} onChange={(e) => { const m = Number(e.target.value); setMonth(m); onNavigate(`/rashifal/monthly/${year}/${m}/${selectedRashi}`); }} className="mt-1 h-10 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-2 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30" />
          </label>
        )}
        <label className="text-xs font-semibold text-[#514541]">{t('kundali.rashi')}
          <select value={selectedRashi} onChange={(e) => { const id = getRashiById(e.target.value)?.id ?? activeRashi.id; setSelectedRashi(id); onNavigate(kind === 'monthly' ? `/rashifal/monthly/${year}/${month}/${id}` : `/rashifal/yearly/${year}/${id}`); }} className="mt-1 h-10 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-2 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30">
            {RASHIS.map((r) => <option key={r.id} value={r.id}>{locale === 'ne' ? r.nameNe : r.nameEn}</option>)}
          </select>
        </label>
        <div className="flex items-end gap-2">
          <button type="button" onClick={() => {
            if (kind === 'monthly') { const nm = month === 1 ? 12 : month - 1; const ny = month === 1 ? year - 1 : year; setYear(ny); setMonth(nm); onNavigate(`/rashifal/monthly/${ny}/${nm}/${selectedRashi}`); }
            else { const ny = year - 1; setYear(ny); onNavigate(`/rashifal/yearly/${ny}/${selectedRashi}`); }
          }} className="h-10 rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm font-semibold text-[#514541] hover:border-[#A52D25]">{t('common.previous')}</button>
          <button type="button" onClick={() => {
            if (kind === 'monthly') { const nm = month === 12 ? 1 : month + 1; const ny = month === 12 ? year + 1 : year; setYear(ny); setMonth(nm); onNavigate(`/rashifal/monthly/${ny}/${nm}/${selectedRashi}`); }
            else { const ny = year + 1; setYear(ny); onNavigate(`/rashifal/yearly/${ny}/${selectedRashi}`); }
          }} className="h-10 rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm font-semibold text-[#514541] hover:border-[#A52D25]">{t('common.next')}</button>
        </div>
      </div>

      <div className="mt-5 space-y-5">
        <section aria-labelledby="rashifal-overview" className="min-w-0 max-w-full overflow-hidden rounded-lg border border-[#E9DED7] bg-[#FFFFFF] p-3 sm:p-4">
          <h3 id="rashifal-overview" className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalPeriodic.overallPlanetaryOverview')}</h3>
          <p className="mt-1 text-xs text-[#514541]">{t('routes.rashifalPeriodic.calculatedFactsOnly')} {t('routes.rashifalPeriodic.effectNeutral')}; {t('routes.rashifalPeriodic.interpretationLabelCalculatedFact')}; {t('routes.rashifalPeriodic.traditionalInterpretationDeferred')} {t('routes.rashifalPeriodic.calculatedFactsAreNotInterpretation')}</p>
          <div className="mt-3 max-w-full">
            <table className="w-full max-w-full table-fixed break-words text-left text-xs">
              <thead><tr className="border-b border-[#E9DED7] text-[#514541]"><th scope="col" className="py-2 pr-2">{t('routes.rashifalPeriodic.planet')}</th><th scope="col" className="py-2 pr-2">{t('routes.rashifalPeriodic.transitRashi')}</th><th scope="col" className="py-2 pr-2">{t('routes.rashifalPeriodic.house')}</th><th scope="col" className="py-2 pr-2">{t('routes.rashifalPeriodic.direction')}</th><th scope="col" className="py-2 pr-2">{t('routes.rashifalPeriodic.periodStart')}</th><th scope="col" className="py-2">{t('routes.rashifalPeriodic.periodEnd')}</th></tr></thead>
              <tbody>
                {transit.atStart.map((p) => <tr key={`start-${p.body}`} className="border-b border-[#E9DED7]"><td className="py-2 pr-2 font-semibold">{planetName(p.body, t)}</td><td className="py-2 pr-2">{rashiName(p.signIndex)}</td><td className="py-2 pr-2">{p.houseFromRashi}</td><td className="py-2 pr-2">{directionLabel(p.direction)}</td><td className="py-2 pr-2">{period.bsStart.year}-{period.bsStart.month}-{period.bsStart.day}</td><td className="py-2">{period.bsEnd.year}-{period.bsEnd.month}-{period.bsEnd.day}</td></tr>)}
              </tbody>
            </table>
          </div>
          <details className="mt-2 rounded-lg border border-[#E9DED7] p-2"><summary className="cursor-pointer text-xs font-medium text-[#514541]">{t('routes.rashifalPeriodic.periodEndFacts')}</summary><ul className="mt-1 space-y-1 text-xs text-[#514541]">{transit.atEnd.map((p) => <li key={`end-${p.body}`}>{planetName(p.body, t)}: {rashiName(p.signIndex)}, {t('routes.rashifalPeriodic.house')} {p.houseFromRashi}, {directionLabel(p.direction)}</li>)}</ul></details>
          <details className="mt-2 min-w-0 rounded-lg border border-[#E9DED7] p-2"><summary className="cursor-pointer text-xs font-medium text-[#514541]">{t('routes.rashifalPeriodic.calculatedFactEntries')}</summary>
            {factOnly.hits.length === 0 ? <p className="mt-1 text-xs text-[#514541]">{t('routes.rashifalPeriodic.noCalculatedFactEntries')}</p> : (
              <ul className="mt-1 space-y-1 text-xs text-[#514541] break-words [overflow-wrap:anywhere]">
                {factOnly.hits.map((h, index) => (
                  <li key={`${h.ruleId}-${h.planet}-${index}`}>
                    {planetName(h.planet, t)} · {rashiName(h.transitRashiIndex)} · {t('routes.rashifalPeriodic.house')} {h.houseFromRashi} · {t('routes.rashifalPeriodic.effectNeutral')} · {t('routes.rashifalPeriodic.interpretationLabelCalculatedFact')}
                  </li>
                ))}
              </ul>
            )}
          </details>
        </section>

        <section aria-labelledby="rashifal-phases" className="min-w-0 max-w-full overflow-hidden"><h3 id="rashifal-phases" className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalPeriodic.periodPhases')}</h3><PhaseList phases={phases} timeline={timeline} /></section>
        <TransitList title={t('routes.rashifalSignTransitions')} events={transit.events} activeIndex={activeIndex} />
        <section aria-labelledby="rashifal-retrograde" className="min-w-0 max-w-full overflow-hidden"><h3 id="rashifal-retrograde" className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalPeriodic.retrogradeActivity')}</h3><StationList title={t('routes.rashifalRetrograde')} events={stations} /><RetrogradeWindowList windows={retrogradeWindows} /></section>
        <section aria-labelledby="rashifal-nodes" className="min-w-0 max-w-full overflow-hidden"><h3 id="rashifal-nodes" className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalPeriodic.rahuKetuMovementsMeanNode')}</h3><NodeList title={t('routes.rashifalMeanNode')} events={nodeEvents} /><p className="mt-2 text-xs text-[#514541] break-words">{t('routes.rashifalPeriodic.currentAtStart')}: {t('routes.rashifalPeriodic.rahuHouse')} {transit.lunarNodesAtStart.rahuHouseFromRashi}, {t('routes.rashifalPeriodic.ketuHouse')} {transit.lunarNodesAtStart.ketuHouseFromRashi}; {t('routes.rashifalPeriodic.convention')}={t('routes.rashifalPeriodic.meanNode')}; {t('routes.rashifalPeriodic.noTrueNodeClaim')} {t('routes.rashifalPeriodic.noScientificInfluenceClaim')}</p></section>
        <section aria-labelledby="rashifal-timeline" className="min-w-0 max-w-full overflow-hidden"><h3 id="rashifal-timeline" className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalPeriodic.periodTimeline')}{kind === 'yearly' ? ` (${t('routes.rashifalPeriodic.chronologicalAcrossBsYear')})` : ''}</h3><TimelineList timeline={timeline} /></section>

        {comparison ? (
          <details className="min-w-0 max-w-full overflow-hidden rounded-lg border border-[#E9DED7] bg-[#FFFFFF] p-3" aria-labelledby="rashifal-comparison">
            <summary id="rashifal-comparison" className="cursor-pointer text-sm font-semibold">{t('routes.rashifalComparison')}</summary>
            <div className="mt-3 space-y-2 text-xs text-[#514541]">
              <p className="font-medium text-[#241D1B]">{t('routes.rashifalPeriodic.calculatedFactsOnly')} {t('routes.rashifalPeriodic.noCareerWealthHealthRelationshipChangesInferred')}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <p className="rounded-lg bg-[#F8F3ED] p-2 break-words">{t('routes.rashifalPeriodic.placementChanges')}: {comparison.placementChanges.length}; {t('routes.rashifalPeriodic.added')}: {comparison.placementsAdded.length}; {t('routes.rashifalPeriodic.removed')}: {comparison.placementsRemoved.length}</p>
                <p className="rounded-lg bg-[#F8F3ED] p-2 break-words">{t('routes.rashifalPeriodic.transitEvents')} {t('routes.rashifalPeriodic.previous')}: {comparison.transitEventCountPrevious}; {t('routes.rashifalPeriodic.current')}: {comparison.transitEventCountCurrent}</p>
                <p className="rounded-lg bg-[#F8F3ED] p-2 break-words">{t('routes.rashifalPeriodic.retrogradeStations')} {t('routes.rashifalPeriodic.previous')}: {comparison.retrogradeStationsPrevious}; {t('routes.rashifalPeriodic.current')}: {comparison.retrogradeStationsCurrent}</p>
                <p className="rounded-lg bg-[#F8F3ED] p-2 break-words">{t('routes.rashifalPeriodic.period')} {t('routes.rashifalPeriodic.previous')}: {comparison.previous.bsStart.year}-{comparison.previous.bsStart.month}-{comparison.previous.bsStart.day}; {t('routes.rashifalPeriodic.current')}: {comparison.current.bsStart.year}-{comparison.current.bsStart.month}-{comparison.current.bsStart.day}</p>
              </div>
              {comparison.placementChanges.length > 0 && (
                <details className="rounded-lg border border-[#E9DED7] p-2">
                  <summary className="cursor-pointer font-medium text-[#514541]">{t('routes.rashifalPeriodic.placementChanges')}</summary>
                  <ul className="mt-1 space-y-1 break-words [overflow-wrap:anywhere]">
                    {comparison.placementChanges.map((change) => (
                      <li key={`placement-${change.body}`}>{planetName(change.body, t)}: {rashiName(change.previousSignIndex)} → {rashiName(change.currentSignIndex)}; {t('routes.rashifalPeriodic.house')} {change.previousHouse} → {change.currentHouse}</li>
                    ))}
                  </ul>
                </details>
              )}
              {comparison.placementsAdded.length > 0 && (
                <details className="rounded-lg border border-[#E9DED7] p-2">
                  <summary className="cursor-pointer font-medium text-[#514541]">{t('routes.rashifalPeriodic.added')}</summary>
                  <ul className="mt-1 space-y-1 break-words [overflow-wrap:anywhere]">
                    {comparison.placementsAdded.map((placement) => (
                      <li key={`added-${placement.body}`}>{planetName(placement.body, t)}: {rashiName(placement.signIndex)}, {t('routes.rashifalPeriodic.house')} {placement.houseFromRashi}</li>
                    ))}
                  </ul>
                </details>
              )}
              {comparison.placementsRemoved.length > 0 && (
                <details className="rounded-lg border border-[#E9DED7] p-2">
                  <summary className="cursor-pointer font-medium text-[#514541]">{t('routes.rashifalPeriodic.removed')}</summary>
                  <ul className="mt-1 space-y-1 break-words [overflow-wrap:anywhere]">
                    {comparison.placementsRemoved.map((placement) => (
                      <li key={`removed-${placement.body}`}>{planetName(placement.body, t)}: {rashiName(placement.signIndex)}, {t('routes.rashifalPeriodic.house')} {placement.houseFromRashi}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </details>
        ) : (
          <section aria-labelledby="rashifal-comparison-empty" className="min-w-0 max-w-full overflow-hidden rounded-lg border border-[#E9DED7] bg-[#FFFFFF] p-3"><h3 id="rashifal-comparison-empty" className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalComparison')}</h3><p className="mt-1 text-sm text-[#514541]">{t('routes.rashifalPeriodic.previousPeriodComparisonUnavailable')} {t('routes.rashifalPeriodic.noDataInvented')}</p></section>
        )}
      </div>
    </section>
  );
};

function houseFromRashi(sel: number, sign: number): number { return ((sign - sel + 12) % 12) + 1; }

const PhaseList: React.FC<{ phases: RashifalPhase[]; timeline: { utcIso: string }[] }> = ({ phases, timeline }) => {
  const { locale, t } = useLocale();
  return (
    <ol className="mt-2 space-y-2 text-xs text-[#514541]">
      {phases.map((p) => {
        const count = timeline.filter((e) => phaseForInstant(phases, e.utcIso) === p.id).length;
        const start = formatTransitionDate(p.startUtcIso);
        const end = formatTransitionDate(p.endUtcIso);
        return (
          <li key={p.id} className="min-w-0 break-words rounded-lg border border-[#E9DED7] p-2">
            <span className="font-semibold">{locale === 'ne' ? p.labelNe : p.labelEn}</span>{' '}
            <time dateTime={p.startUtcIso}>{start.bsDate} {t('routes.rashifalPeriodic.bs')} / {start.adDate} {t('routes.rashifalPeriodic.ad')}</time> → <time dateTime={p.endUtcIso}>{end.bsDate} {t('routes.rashifalPeriodic.bs')} / {end.adDate} {t('routes.rashifalPeriodic.ad')}</time> · {t('routes.rashifalPeriodic.events')}={count}
          </li>
        );
      })}
    </ol>
  );
};

const TimelineList: React.FC<{ timeline: TimelineItem[] }> = ({ timeline }) => {
  const { t } = useLocale();
  if (timeline.length === 0) return <p className="mt-2 rounded-lg border border-[#E9DED7] p-3 text-sm text-[#514541]">{t('routes.rashifalPeriodic.noCalculatedSignStationNodeEvents')} {t('routes.rashifalPeriodic.noEventsInvented')}</p>;
  return <ol className="mt-2 space-y-2 text-xs text-[#514541]">{timeline.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return <li key={`${e.kind}-${e.body}-${e.utcIso}-${i}`} className="min-w-0 break-words rounded-lg border border-[#E9DED7] p-2 [overflow-wrap:anywhere]"><span className="font-semibold">{e.title}</span> · <time dateTime={e.utcIso}>{d.bsDate} {t('routes.rashifalPeriodic.bs')} · {d.adDate} {t('routes.rashifalPeriodic.ad')} · {t('routes.rashifalPeriodic.npt')} {e.kathmanduDisplay}</time>{e.house ? ` · ${t('routes.rashifalPeriodic.house')} ${e.house}` : ''}</li>; })}</ol>;
};

const TransitList: React.FC<{ title: string; events: TransitEvent[]; activeIndex: number }> = ({ title, events, activeIndex }) => {
  const { locale, t } = useLocale();
  const rashiName = (index: number): string => {
    const meta = RASHIS[((index % 12) + 12) % 12];
    if (!meta) return '';
    return locale === 'ne' ? meta.nameNe : meta.nameEn;
  };
  const directionLabel = (value: string): string => value === 'retrograde'
    ? t('routes.rashifalPeriodic.retrograde')
    : t('routes.rashifalPeriodic.prograde');
  return (
    <section aria-labelledby="rashifal-movements" className="min-w-0 max-w-full overflow-hidden rounded-lg border border-[#E9DED7] bg-[#FFFFFF] p-3 sm:p-4">
      <h3 id="rashifal-movements" className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalPeriodic.planetaryMovements')}</h3><h4 className="mt-1 text-xs font-medium text-[#514541]">{title}</h4>
      {events.length === 0 ? <p className="mt-2 rounded-lg border border-[#E9DED7] p-3 text-sm text-[#514541]">{t('routes.rashifalPeriodic.noCalculatedSignTransitions')} {t('routes.rashifalPeriodic.noEventsInvented')}</p> : (
        <ul className="mt-2 space-y-2">
          {events.slice(0, 80).map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return (
            <li key={`${e.body}-${e.utcIso}-${i}`} className="min-w-0 break-words rounded-lg border border-[#E9DED7] p-3 text-sm">
              <details>
                <summary className="cursor-pointer"><span className="font-semibold">{planetName(e.body, t)}</span> {rashiName(e.fromRashiIndex)} → {rashiName(e.nextRashiIndex)} · {d.bsDate} {t('routes.rashifalPeriodic.bs')} · {d.adDate} {t('routes.rashifalPeriodic.ad')} · {directionLabel(e.direction)}</summary>
                <div className="mt-2 space-y-1 text-xs text-[#514541]">
                  <p>{t('routes.rashifalPeriodic.planet')}: {planetName(e.body, t)}</p><p>{t('routes.rashifalPeriodic.transitRashi')}: {rashiName(e.nextRashiIndex)}</p><p>{t('routes.rashifalPeriodic.houseFromSelectedMoonSign')}: {houseFromRashi(activeIndex, e.nextRashiIndex)}</p><p>{t('routes.rashifalPeriodic.astronomicalFacts')}: {t('routes.rashifalPeriodic.siderealSignBoundary')}; {t('routes.rashifalPeriodic.npt')} {e.kathmanduDisplay}; {t('routes.rashifalPeriodic.direction')}={directionLabel(e.direction)}</p><p>{t('routes.rashifalPeriodic.effectNeutral')}; {t('routes.rashifalPeriodic.interpretationLabelCalculatedFact')}; {t('routes.rashifalPeriodic.traditionalInterpretationDeferred')}</p>
                </div>
              </details>
            </li>); })}
        </ul>)}
    </section>
  );
};

const StationList: React.FC<{ title: string; events: StationEvent[] }> = ({ title, events }) => {
  const { t } = useLocale();
  const stationTypeLabel = (type: StationEvent['type']): string =>
    type === 'direct_to_retrograde'
      ? t('routes.rashifalPeriodic.stationDirectToRetrograde')
      : t('routes.rashifalPeriodic.stationRetrogradeToDirect');
  return (
    <div className="mt-1 min-w-0 max-w-full overflow-hidden">
      <h4 className="text-sm font-semibold text-[#241D1B]">{title}</h4>
      {events.length === 0 ? <p className="mt-2 text-sm text-[#514541]">{t('routes.rashifalPeriodic.noConvergedRetrogradeDirectStation')}</p> : <ul className="mt-2 space-y-2 text-sm">{events.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); const retro = e.type === 'direct_to_retrograde'; return <li key={`${e.body}-${e.type}-${e.utcIso}-${i}`} className="min-w-0 break-words rounded-lg border p-2 [overflow-wrap:anywhere]" style={{ borderColor: retro ? '#A52D25' : '#514541', backgroundColor: '#F8F3ED' }}><span className="font-semibold">{planetName(e.body, t)}</span> <span>{stationTypeLabel(e.type)}</span> · <time dateTime={e.utcIso}>{d.bsDate} {t('routes.rashifalPeriodic.bs')} · {d.adDate} {t('routes.rashifalPeriodic.ad')} · {t('routes.rashifalPeriodic.npt')} {e.kathmanduDisplay}</time> · {t('routes.rashifalPeriodic.effectNeutral')}</li>; })}</ul>}
    </div>
  );
};

const RetrogradeWindowList: React.FC<{ windows: RetrogradeWindow[] }> = ({ windows }) => {
  const { t } = useLocale();
  if (windows.length === 0) return <p className="mt-2 text-sm text-[#514541]">{t('routes.rashifalPeriodic.noConvergedRetrogradeWindow')}</p>;
  return (
    <ul className="mt-2 space-y-2 text-xs text-[#514541]">
      {windows.map((w, i) => {
        const startD = w.startUtcIso ? formatTransitionDate(w.startUtcIso, w.start?.kathmanduDisplay) : null;
        const endD = w.endUtcIso ? formatTransitionDate(w.endUtcIso, w.end?.kathmanduDisplay) : null;
        const startText = startD ? `${startD.bsDate} ${t('routes.rashifalPeriodic.bs')} / ${startD.adDate} ${t('routes.rashifalPeriodic.ad')} / ${t('routes.rashifalPeriodic.npt')} ${w.start?.kathmanduDisplay ?? startD.kathmanduDisplay ?? startD.adDate}` : t('routes.rashifalPeriodic.beforePeriodUnavailable');
        const endText = endD ? `${endD.bsDate} ${t('routes.rashifalPeriodic.bs')} / ${endD.adDate} ${t('routes.rashifalPeriodic.ad')} / ${t('routes.rashifalPeriodic.npt')} ${w.end?.kathmanduDisplay ?? endD.kathmanduDisplay ?? endD.adDate}` : t('routes.rashifalPeriodic.afterPeriodUnavailable');
        return <li key={`${w.body}-${w.startUtcIso}-${w.endUtcIso}-${i}`} className="min-w-0 break-words rounded-lg border border-[#E9DED7] p-2 [overflow-wrap:anywhere]">{planetName(w.body, t)} {t('routes.rashifalPeriodic.retrogradeWindow')}: {t('routes.rashifalPeriodic.start')}={startText} {t('routes.rashifalPeriodic.end')}={endText} {t('routes.rashifalPeriodic.converged')}={w.converged ? t('routes.rashifalPeriodic.convergedTrue') : t('routes.rashifalPeriodic.convergedFalse')}</li>;
      })}
    </ul>
  );
};

const NodeList: React.FC<{ title: string; events: NodeTransition[] }> = ({ title, events }) => {
  const { locale, t } = useLocale();
  const rashiName = (index: number): string => {
    const meta = RASHIS[((index % 12) + 12) % 12];
    if (!meta) return '';
    return locale === 'ne' ? meta.nameNe : meta.nameEn;
  };
  const nodeLabel = (body: NodeTransition['body']): string =>
    body === 'Rahu' ? t('routes.rashifalPeriodic.rahu') : t('routes.rashifalPeriodic.ketu');
  return (
    <div className="mt-1 min-w-0 max-w-full overflow-hidden">
      <h4 className="text-sm font-semibold text-[#241D1B]">{title}</h4>
      <p className="text-xs text-[#514541]">
        {t('routes.rashifalPeriodic.meanNodeResults')} {t('routes.rashifalPeriodic.noTrueNodeClaim')} {t('routes.rashifalPeriodic.noScientificInfluenceClaim')} {t('routes.rashifalPeriodic.effectNeutral')}
      </p>
      {events.length === 0 ? <p className="mt-2 text-sm text-[#514541]">{t('routes.rashifalPeriodic.noMeanNodeSignTransition')} {t('routes.rashifalPeriodic.noEventsInvented')}</p> : <ul className="mt-2 space-y-2 text-sm">{events.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return <li key={`${e.body}-${e.utcIso}-${i}`} className="min-w-0 break-words rounded-lg border border-[#E9DED7] p-2 [overflow-wrap:anywhere]">{nodeLabel(e.body)} {rashiName(e.fromRashiIndex)} → {rashiName(e.nextRashiIndex)} · <time dateTime={e.utcIso}>{d.bsDate} {t('routes.rashifalPeriodic.bs')} · {d.adDate} {t('routes.rashifalPeriodic.ad')}</time> · {t('routes.rashifalPeriodic.house')} {e.houseFromRashi} · {t('routes.rashifalPeriodic.meanNode')}</li>; })}</ul>}
    </div>
  );
};
