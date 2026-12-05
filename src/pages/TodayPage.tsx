import React, { useEffect, useState } from 'react';
import { ArrowRight, Globe, Calendar, Sparkles } from 'lucide-react';
import { getTodayNepal, toDevanagariDigits } from '../../lib/bsConverter';
import { getHolidaysForDate } from '../../lib/holidays';
import type { FaqItem } from '../../lib/seo';
import { AdSlot } from '../components/AdSlot';
import { FaqSection } from '../components/FaqSection';
import { HolidayReferenceNote } from '../components/HolidayReferenceNote';
import { useLocale } from '../../contexts/LocaleContext';
import { formatLocaleNumber } from '../../lib/i18n/format';

interface TodayPageProps {
  faqs: FaqItem[];
  nowMs?: number;
  onNavigate: (path: string) => void;
  rashifalIndexingEnabled?: boolean;
}

export const TodayPage: React.FC<TodayPageProps> = ({
  faqs,
  nowMs,
  onNavigate,
  rashifalIndexingEnabled = false,
}) => {
  const { locale, t } = useLocale();
  const [today, setToday] = useState(() => getTodayNepal(nowMs !== undefined ? new Date(nowMs) : undefined));

  useEffect(() => {
    setToday(getTodayNepal());
    const id = window.setInterval(() => {
      setToday(getTodayNepal());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const holidaysToday = getHolidaysForDate(today.bs.year, today.bs.month, today.bs.day);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-stone-500">
        <a href="/" onClick={(e) => handleLink(e, '/')} className="hover:text-[#9A3412] hover:underline">
          Home
        </a>
        <span className="mx-2">/</span>
        <span className="text-stone-800">{t('routes.todayTitle')}</span>
      </nav>

      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
        {t('routes.todayTitle')} — {locale === 'ne' ? today.bs.formattedNe : today.bs.formattedEn}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
        {t('routes.todaySubtitle')}
      </p>

      {/* Primary Today Card */}
      <section
        aria-labelledby="today-date-heading"
        className="mt-8 rounded-xl border border-stone-200 bg-white p-6 shadow-xs sm:p-10"
      >
        <h2 id="today-date-heading" className="text-xs font-semibold uppercase tracking-widest text-stone-500">
          {locale === 'ne' ? 'आजको नेपाली मिति र नेपाल समय' : 'Today’s Nepali date and Nepal time'}
        </h2>
        <div className="mt-4 flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412]">
              {locale === 'ne' ? 'बिक्रम सम्बत (नेपाली मिति)' : 'Bikram Sambat (Nepali Date)'}
            </p>
            <p className="mt-2 font-display text-4xl font-bold text-stone-900 sm:text-5xl">
              {locale === 'ne'
                ? `${today.bs.monthNameNe} ${toDevanagariDigits(today.bs.day)}, ${toDevanagariDigits(today.bs.year)} वि.सं.`
                : `${today.bs.monthNameEn} ${formatLocaleNumber(today.bs.day, locale)}, ${formatLocaleNumber(today.bs.year, locale)} BS`}
            </p>
            <p className="mt-1 text-base text-stone-600">
              {locale === 'ne' ? today.weekday.ne : today.weekday.en}
            </p>
          </div>

          <div className="border-t border-stone-200 pt-6 sm:border-t-0 sm:border-l sm:pl-8 sm:pt-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">
              {locale === 'ne' ? 'ग्रेगोरियन (ई.सं.) र नेपाल समय' : 'Gregorian (AD) &amp; Nepal Time'}
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-stone-900 tabular-nums">
              {today.ad.formattedEn}
            </p>
            <p className="mt-2 flex items-center gap-2 font-mono text-sm text-stone-600 tabular-nums">
              <Globe className="h-4 w-4 text-[#9A3412]" aria-hidden="true" />
              <span>{today.nepalTime} NPT (UTC+05:45)</span>
            </p>
            <p className="mt-2 font-mono text-xs text-stone-500 tabular-nums">
              {locale === 'ne'
                ? `वि.सं. आइएसओ: ${today.bs.iso} · ई.सं. आइएसओ: ${today.ad.iso}`
                : `BS ISO: ${today.bs.iso} · AD ISO: ${today.ad.iso}`}
            </p>
          </div>
        </div>

        {/* Today's Holiday / Working Day Status */}
        <div className="mt-8 border-t border-stone-200 pt-5">
          <h2 className="text-sm font-semibold text-stone-900">
            {locale === 'ne' ? 'आजको बिदा वा पर्व स्थिति' : 'Today’s holiday or festival status'}
          </h2>
          <div className="mt-3">
          {holidaysToday.length > 0 ? (
            <div className="space-y-2">
              <div className="space-y-1">
                {holidaysToday.map((h) => (
                  <p key={h.id} className="text-sm font-semibold text-[#9A3412]">
                    {locale === 'ne' ? h.nameNe : h.nameEn} — {locale === 'ne'
                      ? h.type === 'women_only'
                        ? 'केवल महिलाका लागि बिदा'
                        : h.isPublicHoliday
                          ? 'सार्वजनिक बिदा सूचीबद्ध'
                          : 'अवलोकन'
                      : h.type === 'women_only'
                        ? 'Women-only Holiday'
                        : h.isPublicHoliday
                          ? 'Listed as a Public Holiday'
                          : 'Observance'}
                  </p>
                ))}
              </div>
              <HolidayReferenceNote />
            </div>
          ) : today.weekday.isHoliday ? (
            <p className="text-sm font-semibold text-[#9A3412]">
              {t('calendar.weeklyRest')}
            </p>
          ) : (
            <p className="text-sm text-stone-600">
              {t('calendar.noHolidayListed')}
            </p>
          )}
          </div>
        </div>

      </section>

      <section aria-labelledby="today-month-calendar-heading" className="mt-8 rounded-xl border border-stone-200 bg-white p-6 shadow-xs">
        <h2 id="today-month-calendar-heading" className="font-display text-xl font-semibold text-[#241D1B]">
          {locale === 'ne' ? 'हालको महिनाको पात्रो' : 'Current month’s calendar'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          {locale === 'ne'
            ? `${today.bs.monthNameNe} ${formatLocaleNumber(today.bs.year, locale)} वि.सं. को पूर्ण पात्रो, बिदा र मितिहरू हेर्नुहोस्।`
            : `View the full ${today.bs.monthNameEn} ${formatLocaleNumber(today.bs.year, locale)} BS calendar with holidays and dates.`}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={`/calendar/${today.bs.year}/${today.bs.monthSlug}`}
            onClick={(e) => handleLink(e, `/calendar/${today.bs.year}/${today.bs.monthSlug}`)}
            className="button-primary inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            {locale === 'ne'
              ? `खोल्नुहोस् ${today.bs.monthNameNe} ${formatLocaleNumber(today.bs.year, locale)} वि.सं. पात्रो`
              : `Open ${today.bs.monthNameEn} ${formatLocaleNumber(today.bs.year, locale)} Calendar`}
          </a>
          {rashifalIndexingEnabled && (
            <a
              href="/rashifal"
              onClick={(e) => handleLink(e, '/rashifal')}
              className="button-secondary inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4 text-[#9A3412]" aria-hidden="true" />
              आजको राशिफल हेर्नुहोस्
            </a>
          )}
        </div>
      </section>

      <section aria-labelledby="today-converter-heading" className="mt-8 rounded-xl border border-stone-200 bg-white p-6 shadow-xs">
        <h2 id="today-converter-heading" className="font-display text-xl font-semibold text-[#241D1B]">
          {locale === 'ne' ? 'मिति रूपान्तरण' : 'Date conversion'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          {locale === 'ne'
            ? 'बिक्रम सम्बत र ग्रेगोरियन मिति बीच रूपान्तरण गर्नुहोस्।'
            : 'Convert dates between Bikram Sambat and Gregorian calendars.'}
        </p>
        <div className="mt-4">
          <a
            href="/date-converter"
            onClick={(e) => handleLink(e, '/date-converter')}
            className="button-secondary inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0"
          >
            {locale === 'ne' ? 'अर्को मिति रूपान्तरण गर्नुहोस्' : 'Convert Another Date'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <div className="mt-8">
        <AdSlot variant="leaderboard" />
      </div>

      <section aria-labelledby="today-guide-link" className="mt-12 rounded-xl border border-[#E9DED7] bg-[#FFFFFF] p-6 shadow-xs">
        <h2 id="today-guide-link" className="font-display text-xl font-semibold text-[#241D1B]">
          {locale === 'ne' ? 'नेपाली पात्रो मार्गदर्शन' : 'Nepali Calendar Guide'}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#514541]">
          {locale === 'ne'
            ? 'बिक्रम संवत्, महिना, BS–AD रूपान्तरण, तिथि र पञ्चाङ्गबारे पूर्ण मार्गदर्शन पढ्नुहोस्।'
            : 'Read the full guide to Bikram Sambat, its months, BS–AD conversion, tithi, and Panchang.'}
        </p>
        <a href="/nepali-calendar-guide" onClick={(e) => handleLink(e, '/nepali-calendar-guide')} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#A52D25] hover:underline">
          {locale === 'ne' ? 'पूर्ण मार्गदर्शन पढ्नुहोस्' : 'Read the full guide'}
        </a>
      </section>

      <FaqSection faqs={faqs} />
    </div>
  );
};
