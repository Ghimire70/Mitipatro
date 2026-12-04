// src/pages/RashifalPage.tsx
//
// Rashifal page — daily only, position-based readings.
// Method: Moon's sidereal position computed by lib/rashifalEngine.ts
// (Astronomy Engine VSOP87/ELP2000-82B pipeline, Lahiri ayanamsha).
// Content: lib/rashifalReadings.ts (editorial, supplied separately).
// Gate: controlled by RASHIFAL_INDEXING_ENABLED via lib/siteConfig.ts.
//   When off: noindex, out of sitemap, unlinked, sample-content note only.
//
// SOURCES:
//   - Astronomy Engine (VSOP87/ELP2000-82B) — named and opened.
//   - Lahiri ayanamsha — named and opened (lib/astronomy/ayanamsha.ts).
//   - Reading text: 'original-editorial' (supplied separately); all 12 positions
//     have an approved variant "a" reading in lib/rashifalReadings.ts.
//
// DISCLAIMER: Entertainment and reference only. Based on the Moon's sidereal
// position. No accuracy claim. Not a substitute for professional advice.

import React, { useMemo } from 'react';
import { Compass } from 'lucide-react';
import {
  computeRashifalEngine,
  moonPositionFromSign,
} from '../../lib/rashifalEngine.js';
import { RASHIFAL_READINGS, type RashifalReading } from '../../lib/rashifalReadings.js';
import { RASHIS } from '../../lib/rashifal.js';
import { getWeeklyRashifal } from '../../lib/rashifal.js';
import { bsToAd, getTodayNepal } from '../../lib/bsConverter.js';
import type { FaqItem } from '../../lib/seo';
import { AdSlot } from '../components/AdSlot';
import { FaqSection } from '../components/FaqSection';
import { useLocale } from '../../contexts/LocaleContext';
import { formatLocaleNumber } from '../../lib/i18n/format';
import { RashifalPeriodSwitcher } from '../components/RasifalPeriodSwitcher';
import { RashifalPeriodicPanel } from '../components/RasifalPeriodicPanel';
import type { RashifalPeriod } from '../../lib/rashifalRoute';

const DAILY_TITLE_KEY = 'routes.rashifalPeriod.daily' as const;

export const RashifalPage: React.FC<{
  faqs: FaqItem[];
  nowMs?: number;
  onNavigate: (path: string) => void;
  rashifalIndexingEnabled?: boolean;
  jyotishIndexingEnabled?: boolean;
  period?: RashifalPeriod;
  rashiId?: string;
  periodBsYear?: number;
  periodBsMonth?: number;
  periodBsDay?: number;
}> = ({ faqs, nowMs, onNavigate, rashifalIndexingEnabled = false, jyotishIndexingEnabled = false, period = 'daily', rashiId, periodBsYear, periodBsMonth, periodBsDay }) => {
  const { locale, t } = useLocale();
  const today = useMemo(
    () => getTodayNepal(nowMs !== undefined ? new Date(nowMs) : undefined),
    [nowMs],
  );

  // Gate: when off, Rashifal is noindex, out of sitemap, unlinked.
  if (!rashifalIndexingEnabled) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-xs text-stone-500">
          <ol className="flex items-center gap-2 flex-wrap">
            <li>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="hover:text-[#9A3412] hover:underline"
              >
                {t('routes.home')}
              </a>
            </li>
          </ol>
        </nav>
        <h1 className="font-display text-3xl font-bold text-stone-900 mt-6 mb-4">
          {t(DAILY_TITLE_KEY) + ' ' + t('navigation.rashifal')}
        </h1>
        <div className="rounded-xl border border-[#E9DED7] bg-[#F8F3ED] p-6 shadow-xs">
          <Compass className="mx-auto h-10 w-10 text-[#A52D25]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-semibold text-stone-900">
            {t('routes.rashifalSampleTitle')}
          </h2>
          <p className="mt-2 text-sm text-stone-700 max-w-xl mx-auto">
            {t('routes.rashifalUnavailable')}
          </p>
          <p className="mt-1 text-xs text-stone-500 max-w-xl mx-auto">
            {t('routes.rashifalNoPrediction')}
          </p>
        </div>
      </div>
    );
  }

  // Monthly / Yearly: calculated transit facts (no unsupported narrative predictions).
  if (period === 'monthly' || period === 'yearly') {
    return (
      <div className="mx-auto max-w-[1440px] min-w-0 px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label={t('navigation.rashifal')} className="text-xs text-stone-500"><a href="/rashifal" onClick={(e) => { e.preventDefault(); onNavigate('/rashifal'); }} className="hover:text-[#9A3412] hover:underline">{t('navigation.rashifal')}</a></nav>
        <h1 className="mt-3 font-display text-3xl font-bold text-stone-900 sm:text-4xl">{(period === 'monthly' ? t('routes.rashifalPeriod.monthly') : t('routes.rashifalPeriod.yearly')) + ' ' + t('navigation.rashifal')}</h1>
        <p className="mt-1 text-sm text-stone-600">{t('routes.rashifalNoPrediction')}</p>
        <RashifalPeriodSwitcher period={period} rashiId={rashiId} bsYear={periodBsYear} bsMonth={periodBsMonth} onNavigate={onNavigate} />
        <RashifalPeriodicPanel
          kind={period}
          rashiId={rashiId}
          bsYear={periodBsYear}
          bsMonth={periodBsMonth}
          nowMs={nowMs}
          onNavigate={onNavigate}
        />
      </div>
    );
  }

  // Weekly: use existing approved weekly editorial data; do not fall through to Daily.
  if (period === 'weekly') {
    const weekly = getWeeklyRashifal(undefined, undefined, nowMs);
    const weeklyPredictions = RASHIS.map((rashi) => weekly.allPredictions?.[rashi.id]);
    const weeklyCoverage = weekly.isAvailable
      ? (locale === 'ne' ? weekly.coverageLabelNe : weekly.coverageLabelEn)
      : (locale === 'ne' ? weekly.missingMessageNe : weekly.missingMessageEn);
    return (
      <div className="mx-auto max-w-[1440px] min-w-0 px-4 py-8 sm:px-6 lg:px-8">
        <RashifalPeriodSwitcher period="weekly" rashiId={rashiId} onNavigate={onNavigate} />
        <section className="surface-raised mt-6 p-4 sm:p-6">
          <h1 className="font-display text-3xl font-bold text-stone-900">{t('routes.rashifalPeriod.weekly') + ' ' + t('navigation.rashifal')}</h1>
          <p className="mt-1 text-sm text-stone-600">{weeklyCoverage}</p>
          {weekly.isAvailable ? (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {RASHIS.map((rashi, index) => {
                const pred = weeklyPredictions[index];
                const hasWeeklyText = pred ? (locale === 'ne' ? pred.descriptionNe.trim().length > 0 : false) : false;
                return (
                  <article key={rashi.id} className="min-w-0 rounded-lg border border-[#E9DED7] bg-white p-4">
                    <h2 className="font-display text-lg font-semibold">{locale === 'ne' ? rashi.nameNe : rashi.nameEn}</h2>
                    {pred && hasWeeklyText ? (
                      <>
                        <p className="mt-2 text-sm leading-relaxed text-stone-700">{pred.descriptionNe}</p>
                        {locale === 'ne' && pred.careerNe ? <p className="mt-2 text-xs text-stone-600">{pred.careerNe}</p> : null}
                      </>
                    ) : <p className="mt-2 text-sm text-stone-500">{t('routes.rashifalUnavailable')}</p>}
                  </article>
                );
              })}
            </div>
          ) : <p className="mt-4 rounded-lg border border-[#E9DED7] bg-white p-4 text-sm text-stone-600">{locale === 'ne' ? weekly.missingMessageNe : weekly.missingMessageEn}</p>}
        </section>
      </div>
    );
  }

  const bsYear = periodBsYear ?? today.bs.year;
  const bsMonth = periodBsMonth ?? today.bs.month;
  const bsDay = periodBsDay ?? today.bs.day;

  const adInfo = bsToAd(bsYear, bsMonth, bsDay);

  const engineResult = computeRashifalEngine(bsYear, bsMonth, bsDay, 'mesha');
  const moonRashiIndex = engineResult.moonRashiIndex;
  const nextChange = engineResult.nextChangeUtc;
  const changesSignToday = engineResult.changesSignToday;

  // Format next change time as Kathmandu NPT
  const nextChangeKathmandu = nextChange
    ? new Date(nextChange.getTime() + 5 * 3600 * 1000 + 45 * 60 * 1000)
        .toISOString()
        .replace(/T/, ' ')
        .replace(/\..*/, '') + ' NPT'
    : null;

  // Build readings for all 12 rashis
  const readingsByRashi = useMemo(() => {
    const readings: Record<string, { reading: RashifalReading | null; position: number }> = {};

    for (const rashi of RASHIS) {
      const position = moonPositionFromSign(rashi.order - 1, moonRashiIndex);
      // Only approved editorial readings (variant "a") are published. Variants
      // b/c are unpublished placeholders and must never blank out the page.
      const variant: 'a' | 'b' | 'c' = 'a';
      const reading = RASHIFAL_READINGS.find(
        (r) => r.position === position && r.variant === variant,
      );
      const approvedReading =
        reading &&
        reading.approved === true &&
        reading.source === 'original-editorial' &&
        reading.textNe.trim().length > 0
          ? reading
          : null;
      readings[rashi.id] = { reading: approvedReading, position };
    }

    return readings;
  }, [bsYear, bsMonth, bsDay, adInfo, moonRashiIndex]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <RashifalPeriodSwitcher period={period} rashiId={rashiId} bsYear={bsYear} bsMonth={bsMonth} onNavigate={onNavigate} />
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="text-xs text-stone-500">
        <ol className="flex items-center gap-2 flex-wrap">
          <li>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#9A3412] hover:underline"
            >
              {t('routes.home')}
            </a>
          </li>
          <li>
            <span className="text-stone-400">{t(DAILY_TITLE_KEY) + ' ' + t('navigation.rashifal')}</span>
          </li>
        </ol>
      </nav>

      {/* Page Header */}
      <div className="mt-6 mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          {t(DAILY_TITLE_KEY) + ' ' + t('navigation.rashifal')}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          {locale === 'ne'
            ? `${today.bs.monthNameNe} ${formatLocaleNumber(bsDay, locale)}, ${formatLocaleNumber(bsYear, locale)} वि.सं.`
            : `${today.bs.monthNameEn} ${bsDay}, ${bsYear} BS`}
          {' '}({adInfo.year}-{String(adInfo.month).padStart(2, '0')}-{String(adInfo.day).padStart(2, '0')})
        </p>
        <p className="mt-1 text-xs text-stone-600">
          {t('routes.rashifalMoonSign')}: {locale === 'ne'
            ? (RASHIS[moonRashiIndex]?.nameNe ?? '')
            : (RASHIS[moonRashiIndex]?.nameEn ?? '')} ({RASHIS[moonRashiIndex]?.englishSign ?? ''})
        </p>
        {changesSignToday && nextChangeKathmandu && (
          <p className="mt-1 text-xs text-[#9A3412] font-medium">
            {locale === 'ne'
              ? `चन्द्रमाको राशि परिवर्तन आज: ${nextChangeKathmandu}`
              : `Moon sign changes today: ${nextChangeKathmandu}`}
          </p>
        )}
        <div className="mt-4 rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-3">
          <p className="text-xs text-stone-600">{t('routes.rashifalNoPrediction')}</p>
          <p className="mt-1 text-xs text-stone-500">entertainment and reference only</p>
        </div>
      </div>

      {/* Rashi navigation */}
      <nav aria-label={t('routes.rashifalViewAllRashis')} className="mb-6 flex flex-wrap gap-2">
        {RASHIS.map((rashi) => {
          const active = rashiId === rashi.id;
          return (
            <a
              key={rashi.id}
              href={`/rashifal/${rashi.id}`}
              onClick={(e) => { e.preventDefault(); onNavigate(`/rashifal/${rashi.id}`); }}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${active ? 'border-[#A52D25] bg-[#FDF2EF] text-[#84251F]' : 'border-stone-200 bg-white text-stone-700 hover:border-[#A52D25]'}`}
            >
              {locale === 'ne' ? rashi.nameNe : rashi.nameEn}
            </a>
          );
        })}
      </nav>

      {/* All 12 Rashis Grid View */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {RASHIS.map((rashi) => {
          const { reading, position } = readingsByRashi[rashi.id];
          const isFocused = rashiId === rashi.id;
          return (
            <article
              key={rashi.id}
              id={`rashi-${rashi.id}`}
              className={`flex flex-col justify-between rounded-xl border bg-white p-5 shadow-xs transition-shadow hover:shadow-sm ${isFocused ? 'border-[#A52D25] ring-1 ring-[#A52D25]/20' : 'border-stone-200'}`}
            >
              <div>
                <div className="flex items-baseline justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-baseline gap-2">
                    <h2 className="font-display text-xl font-bold text-stone-900">
                      {locale === 'ne' ? rashi.nameNe : rashi.nameEn}
                    </h2>
                    <span className="text-xs text-stone-500 font-medium">
                      {locale === 'ne' ? `${rashi.nameEn} · ${rashi.englishSign}` : rashi.englishSign}
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-stone-400">
                  {t('routes.rashifalMoonPosition')}: {position}
                </p>
              </div>

              {reading && locale === 'ne' ? (
                <div className="mt-4 rounded-lg border border-stone-200 bg-[#FBF9F5] p-4">
                  <p className="text-sm leading-relaxed text-stone-800">
                    {reading.textNe}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <span className="font-semibold text-stone-600">{t('routes.rashifalLuckyColor')}:</span>
                    <span className="font-medium text-[#9A3412]">{reading.luckyColorNe ?? "—"}</span>
                    <span className="font-semibold text-stone-600">{t('routes.rashifalLuckyNumber')}:</span>
                    <span className="font-medium text-[#9A3412]">{reading.luckyNumber ?? "—"}</span>
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-lg border border-stone-200 bg-white p-4">
                  <p className="text-sm text-stone-500 italic">
                    {t('routes.rashifalEditorialUnavailable')}
                  </p>
                  {locale !== 'ne' && (
                    <p className="mt-1 text-xs text-stone-400">Approved editorial readings are currently published in Nepali.</p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Internal Navigation Links */}
      <section aria-label="Related calendar links" className="mt-12 border-t border-stone-200 pt-8">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-500">
          सम्बन्धित पात्रो तथा सेवाहरू (Related Calendar Tools)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <a
            href="/aaja-ko-miti"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/aaja-ko-miti');
            }}
            className="rounded-lg border border-stone-200 bg-white p-4 transition-colors hover:border-[#9A3412]"
          >
            <span className="block font-semibold text-stone-900 text-sm">
              आजको मिति (Aaja Ko Miti)
            </span>
            <span className="block text-xs text-stone-500 mt-1">
              {today.bs.formattedEn} ({today.weekday.ne})
            </span>
          </a>
          <a
            href={`/calendar/${today.bs.year}/${today.bs.monthSlug}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/calendar/${today.bs.year}/${today.bs.monthSlug}`);
            }}
            className="rounded-lg border border-stone-200 bg-white p-4 transition-colors hover:border-[#9A3412]"
          >
            <span className="block font-semibold text-stone-900 text-sm">
              {today.bs.monthNameEn} {today.bs.year} क्यालेन्डर
            </span>
            <span className="block text-xs text-stone-500 mt-1">
              महिनाको सम्पूर्ण तिथि तथा बिदाहरू हेर्नुहोस्
            </span>
          </a>
          <a
            href="/date-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/date-converter');
            }}
            className="rounded-lg border border-stone-200 bg-white p-4 transition-colors hover:border-[#9A3412]"
          >
            <span className="block font-semibold text-stone-900 text-sm">
              BS ↔ AD मिति परिवर्तन
            </span>
            <span className="block text-xs text-stone-500 mt-1">
              २००० देखि २०९० वि.सं. सम्मका मिति रूपान्तरण
            </span>
          </a>
          {jyotishIndexingEnabled && (
            <a
              href="/kundali"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/kundali');
              }}
              className="rounded-lg border border-stone-200 bg-white p-4 transition-colors hover:border-[#9A3412]"
            >
              <span className="block font-semibold text-stone-900 text-sm">
                तपाईंको कुण्डली बनाउनुहोस् (Create your Kundali)
              </span>
              <span className="block text-xs text-stone-500 mt-1">
                लग्न, ग्रहस्थिति र दशा सहितको जन्मपत्री गणना गर्नुहोस्
              </span>
            </a>
          )}
        </div>
      </section>

      {/* FAQs Section */}
      <FaqSection faqs={faqs} />
    </div>
  );
};
