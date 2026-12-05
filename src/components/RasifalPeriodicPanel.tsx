import React, { useEffect, useMemo, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { RASHIS, getRashiById } from '../../lib/rashifal';
import { monthlyPeriod, yearlyPeriod, currentBsMonth, type PeriodBounds } from '../../lib/rashifalPeriod';
import { computePeriodTransit, type TransitEvent } from '../../lib/rashifalTransit';
import { findRetrogradeWindows, type StationEvent, type RetrogradeWindow } from '../../lib/rashifalRetrograde';
import { findLunarNodeTransitions, type NodeTransition } from '../../lib/rashifalNodeTransitions';
import { formatTransitionDate } from '../../lib/rashifalEventFormat';
import { previousMonthlyPeriod, previousYearlyPeriod, comparePeriodTransit } from '../../lib/rashifalComparison';
import { isArchivePeriodSupported } from '../../lib/rashifalArchive';
import { buildFactOnlyInterpretation, FACT_ONLY_DISCLAIMER, type RuleHit } from '../../lib/rashifalInterpretation';
import { splitPeriodIntoPhases, phaseForInstant, type RashifalPhase } from '../../lib/rashifalPhases';

export type PeriodicKind = 'monthly' | 'yearly';

type TimelineItem = { kind: 'sign' | 'station' | 'node'; body: string; utcIso: string; kathmanduDisplay: string; title: string; house: number };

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

  if (!period || !transit || !factOnly) {
    return (
      <section className="mt-6 rounded-xl border border-[#E9DED7] bg-[#F8F3ED] p-5 shadow-xs sm:p-6" role="status">
        <p className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalUnavailable')}</p>
        <p className="mt-2 max-w-2xl text-xs leading-5 text-[#514541]">{FACT_ONLY_DISCLAIMER}</p>
        <p className="mt-2 text-xs text-[#514541]">No unsupported period, missing event, or unavailable calculation is shown as zero or fabricated data.</p>
      </section>
    );
  }

  const label = locale === 'ne' ? period.labelNe : period.labelEn;
  const adRange = `${period.adStart.year}-${String(period.adStart.month).padStart(2, '0')}-${String(period.adStart.day).padStart(2, '0')} → ${period.adEnd.year}-${String(period.adEnd.month).padStart(2, '0')}-${String(period.adEnd.day).padStart(2, '0')}`;
  const bsRange = `${period.bsStart.year}-${period.bsStart.month}-${period.bsStart.day} → ${period.bsEnd.year}-${period.bsEnd.month}-${period.bsEnd.day}`;

  const timeline: TimelineItem[] = [
    ...transit.events.map((e) => ({ kind: 'sign' as const, body: e.body, utcIso: e.utcIso, kathmanduDisplay: e.kathmanduDisplay, title: `${e.body} ${RASHIS[e.fromRashiIndex]?.nameEn ?? e.fromRashiIndex} → ${RASHIS[e.nextRashiIndex]?.nameEn ?? e.nextRashiName} (${e.direction})`, house: houseFromRashi(activeIndex, e.nextRashiIndex) })),
    ...stations.map((s) => ({ kind: 'station' as const, body: s.body, utcIso: s.utcIso, kathmanduDisplay: s.kathmanduDisplay, title: `${s.body} ${s.type}`, house: 0 })),
    ...nodeEvents.map((n) => ({ kind: 'node' as const, body: n.body, utcIso: n.utcIso, kathmanduDisplay: n.kathmanduDisplay, title: `${n.body} ${n.fromRashiName} → ${n.nextRashiName} mean-node`, house: n.houseFromRashi })),
  ].sort((a, b) => a.utcIso.localeCompare(b.utcIso));

  return (
    <section className="surface-raised mt-6 min-w-0 max-w-full overflow-hidden p-4 sm:p-6" aria-labelledby="rashifal-transit-heading">
      <header className="border-b border-[#E9DED7] pb-4">
        <h2 id="rashifal-transit-heading" className="font-display text-2xl font-bold text-[#241D1B]">{t('routes.rashifalTransitTitle')}</h2>
        <p className="mt-1 text-sm text-[#514541]">{label} · {locale === 'ne' ? activeRashi.nameNe : activeRashi.nameEn} · {t('routes.rashifalCalculatedFacts')}</p>
        <p className="mt-1 text-xs text-[#514541]">{t('routes.rashifalPeriodic.bs')} {bsRange} · {t('routes.rashifalPeriodic.ad')} {adRange} · {t('routes.rashifalPeriodic.asiaKathmandu')} · {t('routes.rashifalPeriodic.lahiri')} · {t('routes.rashifalPeriodic.chandraRashiHouse')} {houseFromRashi(activeIndex, activeIndex)}</p>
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
        <p className="mt-2 text-xs leading-5 text-[#514541]">{FACT_ONLY_DISCLAIMER}</p>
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
        <section aria-labelledby="rashifal-overview" className="rounded-lg border border-[#E9DED7] bg-[#FFFFFF] p-3 sm:p-4">
          <h3 id="rashifal-overview" className="text-sm font-semibold text-[#241D1B]">Overall planetary overview</h3>
          <p className="mt-1 text-xs text-[#514541]">{t('routes.rashifalPeriodic.ruleHits')}={factOnly.hits.length}; {t('routes.rashifalPeriodic.effectNeutral')}; {t('routes.rashifalPeriodic.interpretationLabelCalculatedFact')}; {t('routes.rashifalPeriodic.traditionalInterpretationDeferred')} {t('routes.rashifalPeriodic.calculatedFactsAreNotInterpretation')}</p>
          <div className="mt-3 max-w-full">
            <table className="w-full max-w-full table-fixed break-words text-left text-xs">
              <thead><tr className="border-b border-[#E9DED7] text-[#514541]"><th scope="col" className="py-2 pr-2">Planet</th><th scope="col" className="py-2 pr-2">Transit Rashi</th><th scope="col" className="py-2 pr-2">House</th><th scope="col" className="py-2 pr-2">Direction</th><th scope="col" className="py-2 pr-2">Period start</th><th scope="col" className="py-2">Period end</th></tr></thead>
              <tbody>
                {transit.atStart.map((p) => <tr key={`start-${p.body}`} className="border-b border-[#E9DED7]"><td className="py-2 pr-2 font-semibold">{p.body}</td><td className="py-2 pr-2">{p.signName}</td><td className="py-2 pr-2">{p.houseFromRashi}</td><td className="py-2 pr-2">{p.direction ?? t('common.notAvailable')}</td><td className="py-2 pr-2">{period.bsStart.year}-{period.bsStart.month}-{period.bsStart.day}</td><td className="py-2">{period.bsEnd.year}-{period.bsEnd.month}-{period.bsEnd.day}</td></tr>)}
              </tbody>
            </table>
          </div>
          <details className="mt-2 rounded-lg border border-[#E9DED7] p-2"><summary className="cursor-pointer text-xs font-medium text-[#514541]">Period end facts</summary><ul className="mt-1 space-y-1 text-xs text-[#514541]">{transit.atEnd.map((p) => <li key={`end-${p.body}`}>{p.body}: {p.signName}, house {p.houseFromRashi}, {p.direction ?? t('common.notAvailable')}</li>)}</ul></details>
          <details className="mt-2 rounded-lg border border-[#E9DED7] p-2"><summary className="cursor-pointer text-xs font-medium text-[#514541]">Fact-only RuleHits</summary><pre className="mt-1 max-h-64 max-w-full overflow-auto rounded-md bg-[#F8F3ED] p-2 break-words whitespace-pre-wrap text-xs text-[#514541]">{JSON.stringify(factOnly.hits.map((h: RuleHit) => ({ ruleId: h.ruleId, planet: h.planet, transitRashi: h.transitRashiName, houseFromRashi: h.houseFromRashi, effect: h.effect, interpretationLabel: h.interpretationLabel, eventIds: h.eventIds, astronomicalFacts: h.explanation.astronomicalFacts })), null, 2)}</pre></details>
        </section>

        <section aria-labelledby="rashifal-phases"><h3 id="rashifal-phases" className="text-sm font-semibold text-[#241D1B]">Period phases</h3><PhaseList phases={phases} timeline={timeline} locale={locale} /></section>
        <TransitList title={t('routes.rashifalSignTransitions')} events={transit.events} activeIndex={activeIndex} />
        <section aria-labelledby="rashifal-retrograde"><h3 id="rashifal-retrograde" className="text-sm font-semibold text-[#241D1B]">Retrograde activity</h3><StationList title={t('routes.rashifalRetrograde')} events={stations} /><RetrogradeWindowList windows={retrogradeWindows} /></section>
        <section aria-labelledby="rashifal-nodes"><h3 id="rashifal-nodes" className="text-sm font-semibold text-[#241D1B]">Rahu/Ketu movements (mean node)</h3><NodeList title={t('routes.rashifalMeanNode')} events={nodeEvents} /><p className="text-xs text-[#514541]">Current atStart: Rahu house {transit.lunarNodesAtStart.rahuHouseFromRashi}, Ketu house {transit.lunarNodesAtStart.ketuHouseFromRashi}; convention={transit.lunarNodesAtStart.convention}; t('routes.rashifalPeriodic.noTrueNodeClaim') + ' ' + t('routes.rashifalPeriodic.noScientificInfluenceClaim').</p></section>
        <section aria-labelledby="rashifal-timeline"><h3 id="rashifal-timeline" className="text-sm font-semibold text-[#241D1B]">Period timeline{kind === 'yearly' ? ' (chronological across BS year)' : ''}</h3><TimelineList timeline={timeline} /></section>

        {comparison ? (
          <details className="rounded-lg border border-[#E9DED7] bg-[#FFFFFF] p-3" aria-labelledby="rashifal-comparison">
            <summary id="rashifal-comparison" className="cursor-pointer text-sm font-semibold">{t('routes.rashifalComparison')}</summary>
            <div className="mt-3 space-y-2 text-xs text-[#514541]">
              <p className="font-medium text-[#241D1B]">Calculated facts only. No career/wealth/health/relationship changes inferred.</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <p className="rounded-lg bg-[#F8F3ED] p-2">placementChanges={comparison.placementChanges.length}; added={comparison.placementsAdded.length}; removed={comparison.placementsRemoved.length}</p>
                <p className="rounded-lg bg-[#F8F3ED] p-2">transitEvents previous={comparison.transitEventCountPrevious} current={comparison.transitEventCountCurrent}</p>
                <p className="rounded-lg bg-[#F8F3ED] p-2">retrogradeStations previous={comparison.retrogradeStationsPrevious} current={comparison.retrogradeStationsCurrent}</p>
                <p className="rounded-lg bg-[#F8F3ED] p-2">period previous={comparison.previous.bsStart.year}-{comparison.previous.bsStart.month}-{comparison.previous.bsStart.day} current={comparison.current.bsStart.year}-{comparison.current.bsStart.month}-{comparison.current.bsStart.day}</p>
              </div>
              <pre className="max-h-64 max-w-full overflow-auto rounded-md bg-[#F8F3ED] p-2 break-words whitespace-pre-wrap">{JSON.stringify({ placementChanges: comparison.placementChanges, notes: comparison.notes }, null, 2)}</pre>
            </div>
          </details>
        ) : (
          <section aria-labelledby="rashifal-comparison-empty" className="rounded-lg border border-[#E9DED7] bg-[#FFFFFF] p-3"><h3 id="rashifal-comparison-empty" className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalComparison')}</h3><p className="mt-1 text-sm text-[#514541]">{locale === 'ne' ? 'यस अवधिको अघिल्लो तुलना उपलब्ध छैन। कुनै डेटा बनाइएको छैन।' : 'Previous period comparison unavailable for this period. No data invented.'}</p></section>
        )}
      </div>
    </section>
  );
};

function houseFromRashi(sel: number, sign: number): number { return ((sign - sel + 12) % 12) + 1; }

const PhaseList: React.FC<{ phases: RashifalPhase[]; timeline: { utcIso: string }[]; locale: string }> = ({ phases, timeline, locale }) => (
  <ol className="mt-2 space-y-2 text-xs text-[#514541]">
    {phases.map((p) => { const count = timeline.filter((e) => phaseForInstant(phases, e.utcIso) === p.id).length; const start = formatTransitionDate(p.startUtcIso); const end = formatTransitionDate(p.endUtcIso); return <li key={p.id} className="rounded-lg border border-[#E9DED7] p-2"><span className="font-semibold">{locale === 'ne' ? p.labelNe : p.labelEn}</span> <time dateTime={p.startUtcIso}>{start.bsDate} BS / {start.adDate} AD</time> → <time dateTime={p.endUtcIso}>{end.bsDate} BS / {end.adDate} AD</time> · events={count}</li>; })}
  </ol>
);

const TimelineList: React.FC<{ timeline: TimelineItem[] }> = ({ timeline }) => {
  if (timeline.length === 0) return <p className="mt-2 rounded-lg border border-[#E9DED7] p-3 text-sm text-[#514541]">No calculated sign/station/node events in this period. No events invented.</p>;
  return <ol className="mt-2 space-y-2 text-xs text-[#514541]">{timeline.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return <li key={`${e.kind}-${e.body}-${e.utcIso}-${i}`} className="rounded-lg border border-[#E9DED7] p-2"><span className="font-semibold">{e.title}</span> · <time dateTime={e.utcIso}>{d.bsDate} BS · {d.adDate} AD · NPT {e.kathmanduDisplay}</time>{e.house ? ` · house ${e.house}` : ''}</li>; })}</ol>;
};

const TransitList: React.FC<{ title: string; events: TransitEvent[]; activeIndex: number }> = ({ title, events, activeIndex }) => {
  const { t } = useLocale();
  return (
  <section aria-labelledby="rashifal-movements" className="rounded-lg border border-[#E9DED7] bg-[#FFFFFF] p-3 sm:p-4">
    <h3 id="rashifal-movements" className="text-sm font-semibold text-[#241D1B]">{t('routes.rashifalPeriodic.planetaryMovements')}</h3><h4 className="mt-1 text-xs font-medium text-[#514541]">{title}</h4>
    {events.length === 0 ? <p className="mt-2 rounded-lg border border-[#E9DED7] p-3 text-sm text-[#514541]">{t('routes.rashifalPeriodic.noCalculatedSignTransitions')} {t('routes.rashifalPeriodic.noEventsInvented')}</p> : (
      <ul className="mt-2 space-y-2">
        {events.slice(0, 80).map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return (
          <li key={`${e.body}-${e.utcIso}-${i}`} className="rounded-lg border border-[#E9DED7] p-3 text-sm">
            <details>
              <summary className="cursor-pointer"><span className="font-semibold">{e.body}</span> {RASHIS[e.fromRashiIndex]?.nameEn ?? e.fromRashiIndex} → {RASHIS[e.nextRashiIndex]?.nameEn ?? e.nextRashiName} · {d.bsDate} BS · {d.adDate} AD · {e.direction}</summary>
              <div className="mt-2 space-y-1 text-xs text-[#514541]">
                <p>{t('routes.rashifalPeriodic.planet')}: {e.body}</p><p>{t('routes.rashifalPeriodic.transitRashi')}: {RASHIS[e.nextRashiIndex]?.nameEn ?? e.nextRashiName}</p><p>{t('routes.rashifalPeriodic.houseFromSelectedMoonSign')}: {houseFromRashi(activeIndex, e.nextRashiIndex)}</p><p>{t('routes.rashifalPeriodic.astronomicalFacts')}: {t('routes.rashifalPeriodic.siderealSignBoundary')}; {t('routes.rashifalPeriodic.npt')} {e.kathmanduDisplay}; {t('routes.rashifalPeriodic.direction')}={e.direction}</p><p>{t('routes.rashifalPeriodic.effectNeutral')}; {t('routes.rashifalPeriodic.interpretationLabelCalculatedFact')}; {t('routes.rashifalPeriodic.traditionalInterpretationDeferred')}</p>
              </div>
            </details>
          </li>); })}
      </ul>)}
  </section>
  );
};

const StationList: React.FC<{ title: string; events: StationEvent[] }> = ({ title, events }) => {
  const { t } = useLocale();
  return (
  <div className="mt-1">
    <h4 className="text-sm font-semibold text-[#241D1B]">{title}</h4>
    {events.length === 0 ? <p className="mt-2 text-sm text-[#514541]">{t('routes.rashifalPeriodic.noConvergedRetrogradeDirectStation')}</p> : <ul className="mt-2 space-y-2 text-sm">{events.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); const retro = e.type === 'direct_to_retrograde'; return <li key={`${e.body}-${e.type}-${e.utcIso}-${i}`} className="rounded-lg border p-2" style={{ borderColor: retro ? '#A52D25' : '#514541', backgroundColor: retro ? '#F8F3ED' : '#F8F3ED' }}><span className="font-semibold">{e.body}</span> <span>{e.type}</span> · <time dateTime={e.utcIso}>{d.bsDate} BS · {d.adDate} AD · NPT {e.kathmanduDisplay}</time> · {t('routes.rashifalPeriodic.effectNeutral')}</li>; })}</ul>}
  </div>
  );
};

const RetrogradeWindowList: React.FC<{ windows: RetrogradeWindow[] }> = ({ windows }) => (
  windows.length === 0 ? <p className="mt-2 text-sm text-[#514541]">No converged retrograde window in period; not proof of no retrograde (see stations + direction facts).</p> : <ul className="mt-2 space-y-2 text-xs text-[#514541]">{windows.map((w, i) => { const startD = w.startUtcIso ? formatTransitionDate(w.startUtcIso, w.start?.kathmanduDisplay) : null; const endD = w.endUtcIso ? formatTransitionDate(w.endUtcIso, w.end?.kathmanduDisplay) : null; return <li key={`${w.body}-${w.startUtcIso}-${w.endUtcIso}-${i}`} className="rounded-lg border border-[#E9DED7] p-2">{w.body} retrograde window: start={startD ? `${startD.bsDate} BS / ${startD.adDate} AD / NPT ${w.start?.kathmanduDisplay ?? startD.kathmanduDisplay ?? startD.adDate}` : 'before period/unavailable'} end={endD ? `${endD.bsDate} BS / ${endD.adDate} AD / NPT ${w.end?.kathmanduDisplay ?? endD.kathmanduDisplay ?? endD.adDate}` : 'after period/unavailable'} converged={String(w.converged)}</li>; })}</ul>
);

const NodeList: React.FC<{ title: string; events: NodeTransition[] }> = ({ title, events }) => {
  const { t } = useLocale();
  return (
    <div className="mt-1">
      <h4 className="text-sm font-semibold text-[#241D1B]">{title}</h4>
      <p className="text-xs text-[#514541]">
        {t('routes.rashifalPeriodic.meanNodeResults')} {t('routes.rashifalPeriodic.noTrueNodeClaim')} {t('routes.rashifalPeriodic.noScientificInfluenceClaim')} {t('routes.rashifalPeriodic.effectNeutral')}
      </p>
      {events.length === 0 ? <p className="mt-2 text-sm text-[#514541]">{t('routes.rashifalPeriodic.noMeanNodeSignTransition')} {t('routes.rashifalPeriodic.noEventsInvented')}</p> : <ul className="mt-2 space-y-2 text-sm">{events.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return <li key={`${e.body}-${e.utcIso}-${i}`} className="rounded-lg border border-[#E9DED7] p-2">{e.body} {e.fromRashiName} → {e.nextRashiName} · <time dateTime={e.utcIso}>{d.bsDate} BS · {d.adDate} AD</time> · {t('routes.rashifalPeriodic.house')} {e.houseFromRashi} · {t('routes.rashifalPeriodic.meanNode')}</li>; })}</ul>}
    </div>
  );
};
