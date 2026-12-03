import React, { useMemo, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { RASHIS, getRashiById } from '../../lib/rashifal';
import { monthlyPeriod, yearlyPeriod, currentBsMonth, type PeriodBounds } from '../../lib/rashifalPeriod';
import { computePeriodTransit, type TransitEvent } from '../../lib/rashifalTransit';
import { findRetrogradeWindows, type StationEvent } from '../../lib/rashifalRetrograde';
import { findLunarNodeTransitions, type NodeTransition } from '../../lib/rashifalNodeTransitions';
import { formatTransitionDate } from '../../lib/rashifalEventFormat';
import { previousMonthlyPeriod, previousYearlyPeriod, comparePeriodTransit } from '../../lib/rashifalComparison';
import { isArchivePeriodSupported } from '../../lib/rashifalArchive';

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
  const rashiIndex = rashi.order - 1;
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

  const stations = useMemo(() => {
    if (!period) return [] as StationEvent[];
    const bodies = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] as const;
    const out: StationEvent[] = [];
    for (const b of bodies) out.push(...findRetrogradeWindows(period.startUtc, period.endUtc, b).flatMap((w) => [w.start, w.end].filter(Boolean) as StationEvent[]));
    return out.sort((a, b) => a.utcIso.localeCompare(b.utcIso));
  }, [period]);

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

  if (!period || !transit) {
    return <section className="mt-6 rounded-xl border border-stone-200 bg-white p-6"><p>{t('routes.rashifalUnavailable')}</p></section>;
  }

  const label = locale === 'ne' ? period.labelNe : period.labelEn;
  const adRange = `${period.adStart.year}-${String(period.adStart.month).padStart(2, '0')}-${String(period.adStart.day).padStart(2, '0')} → ${period.adEnd.year}-${String(period.adEnd.month).padStart(2, '0')}-${String(period.adEnd.day).padStart(2, '0')}`;
  const bsRange = `${period.bsStart.year}-${period.bsStart.month}-${period.bsStart.day} → ${period.bsEnd.year}-${period.bsEnd.month}-${period.bsEnd.day}`;

  return (
    <section className="mt-6 rounded-xl border border-stone-200 bg-white p-4 sm:p-6">
      <h2 className="font-display text-2xl font-bold text-stone-900">{t('routes.rashifalTransitTitle')}</h2>
      <p className="mt-1 text-sm text-stone-600">{label} · {activeRashi.nameNe} ({activeRashi.englishSign}) · {t('routes.rashifalCalculatedFacts')}</p>
      <p className="mt-1 text-xs text-stone-500">BS {bsRange} · AD {adRange} · Asia/Kathmandu · Lahiri</p>
      <p className="mt-2 text-xs text-[#9A3412]">{t('routes.rashifalNoPrediction')}</p>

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

      <div className="mt-5 space-y-4">
        <TransitList title={t('routes.rashifalSignTransitions')} events={transit.events} activeIndex={activeIndex} locale={locale} />
        <StationList title={t('routes.rashifalRetrograde')} events={stations} activeIndex={activeIndex} locale={locale} />
        <NodeList title={t('routes.rashifalMeanNode')} events={nodeEvents} locale={locale} />
        {comparison && (
          <details className="rounded-lg border border-stone-200 p-3">
            <summary className="cursor-pointer text-sm font-semibold">{t('routes.rashifalComparison')}</summary>
            <pre className="mt-2 overflow-x-auto text-xs text-stone-600">{JSON.stringify({ placementChanges: comparison.placementChanges, transitEventCountPrevious: comparison.transitEventCountPrevious, transitEventCountCurrent: comparison.transitEventCountCurrent, retrogradeStationsPrevious: comparison.retrogradeStationsPrevious, retrogradeStationsCurrent: comparison.retrogradeStationsCurrent, notes: comparison.notes }, null, 2)}</pre>
          </details>
        )}
      </div>
    </section>
  );
};

const TransitList: React.FC<{ title: string; events: TransitEvent[]; activeIndex: number; locale: string }> = ({ title, events, activeIndex }) => (
  <div>
    <h3 className="text-sm font-semibold text-stone-800">{title}</h3>
    {events.length === 0 ? <p className="mt-1 text-sm text-stone-500">—</p> : (
      <ul className="mt-2 space-y-2">
        {events.slice(0, 80).map((e, i) => {
          const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay);
          return (
            <li key={`${e.body}-${e.utcIso}-${i}`} className="rounded-lg border border-stone-100 p-3 text-sm">
              <details>
                <summary className="cursor-pointer"><span className="font-semibold">{e.body}</span> {RASHIS[e.fromRashiIndex]?.nameEn ?? e.fromRashiIndex} → {e.nextRashiName} · {d.bsDate} BS · {d.adDate} AD · {e.direction}</summary>
                <div className="mt-2 text-xs text-stone-600">
                  <p>House from selected Moon sign: {houseFromRashi(activeIndex, e.nextRashiIndex)}</p>
                  <p>Calculated facts: sidereal sign boundary; NPT {e.kathmanduDisplay}</p>
                  <p>Traditional interpretation: not included without a documented rule.</p>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    )}
  </div>
);

function houseFromRashi(sel: number, sign: number): number { return ((sign - sel + 12) % 12) + 1; }

const StationList: React.FC<{ title: string; events: StationEvent[]; activeIndex: number; locale: string }> = ({ title, events }) => (
  <div>
    <h3 className="text-sm font-semibold text-stone-800">{title}</h3>
    {events.length === 0 ? <p className="mt-1 text-sm text-stone-500">—</p> : (
      <ul className="mt-2 space-y-1 text-sm">
        {events.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return <li key={`${e.body}-${e.type}-${e.utcIso}-${i}`}>{e.body} {e.type} · {d.bsDate} BS · {d.adDate} AD · NPT {e.kathmanduDisplay}</li>; })}
      </ul>
    )}
  </div>
);

const NodeList: React.FC<{ title: string; events: NodeTransition[]; locale: string }> = ({ title, events }) => (
  <div>
    <h3 className="text-sm font-semibold text-stone-800">{title}</h3>
    <p className="text-xs text-stone-500">mean-node results</p>
    {events.length === 0 ? <p className="mt-1 text-sm text-stone-500">—</p> : (
      <ul className="mt-2 space-y-1 text-sm">
        {events.map((e, i) => { const d = formatTransitionDate(e.utcIso, e.kathmanduDisplay); return <li key={`${e.body}-${e.utcIso}-${i}`}>{e.body} {RASHIS[e.fromRashiIndex]?.nameEn ?? e.fromRashiIndex} → {e.nextRashiName} · {d.bsDate} BS · {d.adDate} AD · house {e.houseFromRashi}</li>; })}
      </ul>
    )}
  </div>
);
