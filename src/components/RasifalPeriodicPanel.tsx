import React, { useMemo, useState } from 'react';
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
    return <section className="mt-6 rounded-xl border border-stone-200 bg-white p-6"><p>{t('routes.rashifalUnavailable')}</p><p className="mt-2 text-xs text-stone-500">{FACT_ONLY_DISCLAIMER}</p></section>;
  }

  const label = locale === 'ne' ? period.labelNe : period.labelEn;
  const adRange = `${period.adStart.year}-${String(period.adStart.month).padStart(2, '0')}-${String(period.adStart.day).padStart(2, '0')} → ${period.adEnd.year}-${String(period.adEnd.month).padStart(2, '0')}-${String(period.adEnd.day).padStart(2, '0')}`;
  const bsRange = `${period.bsStart.year}-${period.bsStart.month}-${period.bsStart.day} → ${period.bsEnd.year}-${period.bsEnd.month}-${period.bsEnd.day}`;

  // Chronological fact timeline (not concatenated monthly text; not prediction).
  const timeline = [
    ...transit.events.map((e) => ({ kind: 'sign' as const, body: e.body, utcIso: e.utcIso, kathmanduDisplay: e.kathmanduDisplay, title: `${e.body} ${RASHIS[e.fromRashiIndex]?.nameEn ?? e.fromRashiIndex} → ${e.nextRashiName} (${e.direction})`, house: houseFromRashi(activeIndex, e.nextRashiIndex) })),
    ...stations.map((s) => ({ kind: 'station' as const, body: s.body, utcIso: s.utcIso, kathmanduDisplay: s.kathmanduDisplay, title: `${s.body} ${s.type}`, house: 0 })),
    ...nodeEvents.map((n) => ({ kind: 'node' as const, body: n.body, utcIso: n.utcIso, kathmanduDisplay: n.kathmanduDisplay, title: `${n.body} ${n.fromRashiName} → ${n.nextRashiName} mean-node`, house: n.houseFromRashi })),
  ].sort((a, b) => a.utcIso.localeCompare(b.utcIso));

  return (
    <section className="mt-6 rounded-xl border border-stone-200 bg-white p-4 sm:p-6">
      <h2 className="font-display text-2xl font-bold text-stone-900">{t('routes.rashifalTransitTitle')}</h2>
      <p className="mt-1 text-sm text-stone-600">{label} · {activeRashi.nameNe} ({activeRashi.englishSign}) · {t('routes.rashifalCalculatedFacts')}</p>
      <p className="mt-1 text-xs text-stone-500">BS {bsRange} · AD {adRange} · Asia/Kathmandu · Lahiri · Chandra Rashi house {houseFromRashi(activeIndex, activeIndex)}</p>
      <p className="mt-2 text-xs text-[#9A3412]">{t('routes.rashifalNoPrediction')}</p>

      {/* fact-only flags */}
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full border border-stone-200 px-2 py-1">effect=neutral</span>
        <span className="rounded-full border border-stone-200 px-2 py-1">interpretationLabel=calculated-fact</span>
        <span className="rounded-full border border-stone-200 px-2 py-1">no auspicious/favorable/challenging</span>
        <span className="rounded-full border border-stone-200 px-2 py-1">no Vedha/Shadbala/natal/Dasha</span>
        <span className="rounded-full border border-stone-200 px-2 py-1">mode={factOnly.mode}</span>
      </div>
      <p className="mt-2 text-xs text-stone-500">{FACT_ONLY_DISCLAIMER}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-xs font-semibold text-stone-600">BS year
          <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="mt-1 h-10 w-full rounded-lg border border-stone-200 px-2" />
        </label>
        {kind === 'monthly' && (
          <label className="text-xs font-semibold text-stone-600">BS month
            <input type="number" min={1} max={12} value={month} onChange={(e) => setMonth(Number(e.target.value))} className="mt-1 h-10 w-full rounded-lg border border-stone-200 px-2" />
          </label>
        )}
        <label className="text-xs font-semibold text-stone-600">Rashi
          <select value={selectedRashi} onChange={(e) => { const id = getRashiById(e.target.value)?.id ?? activeRashi.id; setSelectedRashi(id); onNavigate(`/rashifal/${kind}/${id}`); }} className="mt-1 h-10 w-full rounded-lg border border-stone-200 px-2">
            {RASHIS.map((r) => <option key={r.id} value={r.id}>{r.nameNe} / {r.englishSign}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-5 space-y-5">
        {/* Overall planetary overview */}
        <section aria-labelledby="rashifal-overview">
          <h3 id="rashifal-overview" className="text-sm font-semibold text-stone-800">Overall planetary overview</h3>
          <p className="mt-1 text-xs text-stone-500">RuleHits={factOnly.hits.length}; effect=neutral; interpretationLabel=calculated-fact; traditional interpretation deferred.</p>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead><tr className="border-b border-stone-200"><th className="py-1">Planet</th><th>Transit Rashi</th><th>House from selected Rashi</th><th>Direction</th><th>Period start</th><th>Period end</th></tr></thead>
              <tbody>
                {transit.atStart.map((p) => <tr key={`start-${p.body}`} className="border-b border-stone-100"><td className="py-1 font-semibold">{p.body}</td><td>{p.signName}</td><td>{p.houseFromRashi}</td><td>{p.direction ?? 'n/a'}</td><td>{transit.period.bsStart.year}-{transit.period.bsStart.month}-{transit.period.bsStart.day}</td><td>{transit.period.bsEnd.year}-{transit.period.bsEnd.month}-{transit.period.bsEnd.day}</td></tr>)}
              </tbody>
            </table>
          </div>
          <details className="mt-2 rounded-lg border border-stone-100 p-2"><summary className="cursor-pointer text-xs">Period end facts</summary><ul className="mt-1 text-xs">{transit.atEnd.map((p) => <li key={`end-${p.body}`}>{p.body}: {p.signName}, house {p.houseFromRashi}, {p.direction ?? 'n/a'}</li>)}</ul></details>
          <details className="mt-2 rounded-lg border border-stone-100 p-2"><summary className="cursor-pointer text-xs">Fact-only RuleHits</summary><pre className="mt-1 max-h-64 overflow-auto text-xs">{JSON.stringify(factOnly.hits.map((h: RuleHit) => ({ ruleId: h.ruleId, planet: h.planet, transitRashi: h.transitRashiName, houseFromRashi: h.houseFromRashi, effect: h.effect, interpretationLabel: h.interpretationLabel, eventIds: h.eventIds, astronomicalFacts: h.explanation.astronomicalFacts })), null, 2)}</pre></details>
        </section>

        {/* Relevant period phases */}
        <section><h3 className="text-sm font-semibold text-stone-800">Period phases</h3><PhaseList phases={phases} timeline={timeline} locale={locale} /></section>

        {/* Planetary movements */}
        <TransitList title={t('routes.rashifalSignTransitions')} events={transit.events} activeIndex={activeIndex} />

        {/* Retrograde activity */}
        <section><h3 className="text-sm font-semibold text-stone-800">Retrograde activity</h3><StationList title={t('routes.rashifalRetrograde')} events={stations} /><RetrogradeWindowList windows={retrogradeWindows} /></section>

        {/* Rahu/Ketu movements */}
        <section><h3 className="text-sm font-semibold text-stone-800">Rahu/Ketu movements (mean node)</h3><NodeList title={t('routes.rashifalMeanNode')} events={nodeEvents} /><p className="text-xs text-stone-500">Current atStart: Rahu house {transit.lunarNodesAtStart.rahuHouseFromRashi}, Ketu house {transit.lunarNodesAtStart.ketuHouseFromRashi}; convention={transit.lunarNodesAtStart.convention}; not true-node; not scientific influence.</p></section>

        {/* Period timeline; yearly chronological across BS year; not concatenated monthly */}
        <section><h3 className="text-sm font-semibold text-stone-800">Period timeline{kind === 'yearly' ? ' (chronological across BS year)' : ''}</h3><TimelineList timeline={timeline} /></section>

        {/* Previous-period comparison */}
        {comparison && (
          <details className="rounded-lg border border-stone-200 p-3">
            <summary className="cursor-pointer text-sm font-semibold">{t('routes.rashifalComparison')}</summary>
            <div className="mt-2 space-y-1 text-xs text-stone-600">
              <p>Calculated facts only. No career/wealth/health/relationship changes inferred.</p>
              <p>placementChanges={comparison.placementChanges.length}; added={comparison.placementsAdded.length}; removed={comparison.placementsRemoved.length}</p>
              <p>transitEvents previous={comparison.transitEventCountPrevious} current={comparison.transitEventCountCurrent}</p>
              <p>retrogradeStations previous={comparison.retrogradeStationsPrevious} current={comparison.retrogradeStationsCurrent}</p>
              <pre className="mt-2 overflow-x-auto">{JSON.stringify({ placementChanges: comparison.placementChanges, notes: comparison.notes }, null, 2)}</pre>
            </div>
          </details>
        )}
      </div>
    </section>
  );
};

function houseFromRashi(sel: number, sign: number): number { return ((sign - sel + 12) % 12) + 1; }

const PhaseList: React.FC<{ phases: RashifalPhase[]; timeline: { utcIso: string }[]; locale: string }> = ({ phases, timeline, locale }) => (
  <ul className="mt-2 space-y-1 text-xs text-stone-600">
    {phases.map((p) => { const count = timeline.filter((e) => phaseForInstant(phases, e.utcIso) === p.id).length; return <li key={p.id}><span className="font-semibold">{locale === 'ne' ? p.labelNe : p.labelEn}</span> {p.startUtcIso} → {p.endUtcIso} · events={count}</li>; })}
  </ul>
);

const TimelineList: React.FC<{ timeline: { kind: string; body: string; utcIso: string; kathmanduDisplay: string; title: string; house: number }[] }> = ({ timeline }) => {
  if (timeline.length === 0) return <p className="mt-1 text-sm text-stone-500">—</p>;
  return <ol className="mt-2 space-y-1 text-xs text-stone-600">{timeline.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return <li key={`${e.kind}-${e.body}-${e.utcIso}-${i}`}><span className="font-semibold">{e.title}</span> · {d.bsDate} BS · {d.adDate} AD · NPT {e.kathmanduDisplay}{e.house ? ` · house ${e.house}` : ''}</li>; })}</ol>;
};

const TransitList: React.FC<{ title: string; events: TransitEvent[]; activeIndex: number }> = ({ title, events, activeIndex }) => (
  <div>
    <h3 className="text-sm font-semibold text-stone-800">{title}</h3>
    {events.length === 0 ? <p className="mt-1 text-sm text-stone-500">—</p> : (
      <ul className="mt-2 space-y-2">
        {events.slice(0, 80).map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return (
          <li key={`${e.body}-${e.utcIso}-${i}`} className="rounded-lg border border-stone-100 p-3 text-sm">
            <details>
              <summary className="cursor-pointer"><span className="font-semibold">{e.body}</span> {RASHIS[e.fromRashiIndex]?.nameEn ?? e.fromRashiIndex} → {e.nextRashiName} · {d.bsDate} BS · {d.adDate} AD · {e.direction}</summary>
              <div className="mt-2 text-xs text-stone-600">
                <p>Planet: {e.body}</p>
                <p>Transit Rashi: {e.nextRashiName}</p>
                <p>House from selected Moon sign: {houseFromRashi(activeIndex, e.nextRashiIndex)}</p>
                <p>Astronomical facts: sidereal sign boundary; NPT {e.kathmanduDisplay}; direction={e.direction}</p>
                <p>effect=neutral; interpretationLabel=calculated-fact; traditional interpretation not included; not auspicious.</p>
              </div>
            </details>
          </li>); })}
      </ul>)}
  </div>
);

const StationList: React.FC<{ title: string; events: StationEvent[] }> = ({ title, events }) => (
  <div>
    <h4 className="text-sm font-semibold text-stone-800">{title}</h4>
    {events.length === 0 ? <p className="mt-1 text-sm text-stone-500">—</p> : <ul className="mt-2 space-y-1 text-sm">{events.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return <li key={`${e.body}-${e.type}-${e.utcIso}-${i}`}>{e.body} {e.type} · {d.bsDate} BS · {d.adDate} AD · NPT {e.kathmanduDisplay} · effect=neutral</li>; })}</ul>}
  </div>
);

const RetrogradeWindowList: React.FC<{ windows: RetrogradeWindow[] }> = ({ windows }) => (
  windows.length === 0 ? <p className="mt-2 text-sm text-stone-500">No converged retrograde window in period; not proof of no retrograde (see stations + direction facts).</p> : <ul className="mt-2 space-y-1 text-xs text-stone-600">{windows.map((w, i) => { const startD = w.startUtcIso ? formatTransitionDate(w.startUtcIso, w.start?.kathmanduDisplay) : null; const endD = w.endUtcIso ? formatTransitionDate(w.endUtcIso, w.end?.kathmanduDisplay) : null; return <li key={`${w.body}-${w.startUtcIso}-${w.endUtcIso}-${i}`}>{w.body} retrograde window: start={startD ? `${startD.bsDate} BS / ${startD.adDate} AD / NPT ${w.start?.kathmanduDisplay ?? startD.kathmanduDisplay ?? startD.adDate}` : 'before period/unavailable'} end={endD ? `${endD.bsDate} BS / ${endD.adDate} AD / NPT ${w.end?.kathmanduDisplay ?? endD.kathmanduDisplay ?? endD.adDate}` : 'after period/unavailable'} converged={String(w.converged)}</li>; })}</ul>
);

const NodeList: React.FC<{ title: string; events: NodeTransition[] }> = ({ title, events }) => (
  <div>
    <h4 className="text-sm font-semibold text-stone-800">{title}</h4><p className="text-xs text-stone-500">mean-node results; not true-node; not scientific influence; effect=neutral</p>
    {events.length === 0 ? <p className="mt-1 text-sm text-stone-500">—</p> : <ul className="mt-2 space-y-1 text-sm">{events.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return <li key={`${e.body}-${e.utcIso}-${i}`}>{e.body} {e.fromRashiName} → {e.nextRashiName} · {d.bsDate} BS · {d.adDate} AD · house {e.houseFromRashi} · mean-node</li>; })}</ul>}
  </div>
);
