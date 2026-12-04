import React, { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { bsToAd, getBsMonthGrid, getTodayNepal, toDevanagariDigits } from '../../lib/bsConverter';
import { WEEKDAYS } from '../../lib/bsData';
import { getHolidaysForMonth } from '../../lib/holidays';
import type { FaqItem } from '../../lib/seo';
import { CalendarGrid } from '../components/CalendarGrid';
import { AdSlot } from '../components/AdSlot';
import { FaqSection } from '../components/FaqSection';
import { useLocale } from '../../contexts/LocaleContext';
import { formatLocaleNumber } from '../../lib/i18n/format';
import { HolidayReferenceNote } from '../components/HolidayReferenceNote';
import { EditorialHero } from '../components/EditorialHero';
import { HolidaysDrawer } from '../components/HolidaysDrawer';
import { ToastBanner } from '../components/ToastBanner';
import { QuickConverterPanel } from '../components/QuickConverterPanel';

interface MonthPageProps {
  year: number;
  month: number; // 1–12
  faqs: FaqItem[];
  nowMs?: number;
  onNavigate: (path: string) => void;
  rashifalIndexingEnabled?: boolean;
}

export const MonthPage: React.FC<MonthPageProps> = ({
  year,
  month,
  faqs,
  nowMs,
  onNavigate,
  rashifalIndexingEnabled = false,
}) => {
  const { locale, t } = useLocale();
  const grid = useMemo(() => getBsMonthGrid(year, month), [year, month]);
  const firstAd = useMemo(() => bsToAd(year, month, 1), [year, month]);
  const lastAd = useMemo(() => bsToAd(year, month, grid.totalDays), [year, month, grid.totalDays]);
  const holidays = useMemo(() => getHolidaysForMonth(year, month), [year, month]);
  const publicCount = holidays.filter((h) => h.isPublicHoliday).length;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string>('');

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  const handleJumpToToday = () => {
    const t = getTodayNepal(nowMs !== undefined ? new Date(nowMs) : undefined);
    if (t.bs.year === year && t.bs.month === month) {
      setToastMessage(locale === 'ne' ? 'पहिले नै आजको मिति हेर्दै हुनुहुन्छ' : 'Already viewing today');
    } else {
      onNavigate(`/calendar/${t.bs.year}/${t.bs.monthSlug}`);
      setToastMessage(locale === 'ne'
        ? `${t.bs.monthNameNe} ${toDevanagariDigits(t.bs.day)}, ${toDevanagariDigits(t.bs.year)} वि.सं.मा जानुभयो`
        : `Jumped to ${t.bs.monthNameEn} ${formatLocaleNumber(t.bs.day, locale)}, ${formatLocaleNumber(t.bs.year, locale)} BS`);
    }
  };

  const handleSelectDate = (bsYear: number, bsMonth: number, bsDay: number) => {
    const monthMeta = getBsMonthGrid(bsYear, bsMonth).monthMeta;
    setToastMessage(locale === 'ne'
      ? `${monthMeta.ne} ${toDevanagariDigits(bsDay)}, ${toDevanagariDigits(bsYear)} वि.सं. छानियो`
      : `Selected ${formatLocaleNumber(bsDay, locale)} ${monthMeta.en}, ${formatLocaleNumber(bsYear, locale)} BS`);
  };

  const handleCloseDrawer = () => setDrawerOpen(false);
  const handleOpenDrawer = () => setDrawerOpen(true);
  const handleCloseToast = () => setToastMessage('');

  const BS_MONTH_NAMES = [
    'Baisakh', 'Jestha', 'Ashad', 'Shrawan', 'Bhadra', 'Ashwin',
    'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra',
  ];

  return (
    <div className="print-month-page mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <ToastBanner
        message={toastMessage}
        visible={toastMessage.length > 0}
        onClose={handleCloseToast}
      />

      <nav aria-label="Breadcrumb" className="print-hidden text-xs text-[#82756F]">
        <a href="/" onClick={(e) => handleLink(e, '/')} className="hover:text-[#A52D25] hover:underline transition-colors">
          {t('routes.home')}
        </a>
        <span className="mx-2">/</span>
        <a
          href={`/calendar/${year}`}
          onClick={(e) => handleLink(e, `/calendar/${year}`)}
          className="hover:text-[#A52D25] hover:underline transition-colors"
        >
          {t('navigation.calendar')} {year}
        </a>
        <span className="mx-2">/</span>
        <span className="text-[#241D1B]">
          {locale === 'ne'
            ? `${grid.monthMeta.ne} ${formatLocaleNumber(year, locale)} वि.सं.`
            : `${grid.monthMeta.en} ${formatLocaleNumber(year, locale)} BS`}
        </span>
      </nav>

      {/* Editorial Hero */}
      <EditorialHero
        bsYear={year}
        bsMonth={month}
        nowMs={nowMs}
        onJumpToToday={handleJumpToToday}
        onOpenHolidays={handleOpenDrawer}
        onNavigate={onNavigate}
        monthSlug={grid.monthMeta.slug}
        rashifalIndexingEnabled={rashifalIndexingEnabled}
      />

      <div className="print-hidden mt-6">
        <AdSlot variant="leaderboard" />
      </div>

      {/* Option A: Wider Calendar Grid + Right-Side Utility Rail */}
      <div className="print-month-layout mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,320px)]">
        {/* Left: Expanded Calendar Grid */}
        <div className="print-calendar-container lg:col-span-1">
          <div className="print-calendar">
            <CalendarGrid
              bsYear={year}
              bsMonth={month}
              nowMs={nowMs}
              onNavigate={onNavigate}
              rashifalIndexingEnabled={rashifalIndexingEnabled}
            />
          </div>
        </div>

        {/* Right: Utility Rail with Converter + Holidays */}
        <aside className="self-start lg:col-span-1 lg:pl-6">
          <QuickConverterPanel nowMs={nowMs} onNavigate={onNavigate} />
          <HolidaysDrawer
            bsYear={year}
            bsMonth={month}
            open={false}
            onClose={() => {}}
            onSelectDate={() => {}}
          />
        </aside>
      </div>

      <div className="print-hidden">
        <section aria-labelledby="month-guide-link" className="mt-12 rounded-xl border border-[#E9DED7] bg-[#FFFFFF] p-6 shadow-xs">
          <h2 id="month-guide-link" className="font-display text-xl font-semibold text-[#241D1B]">
            {locale === 'ne' ? 'नेपाली पात्रो मार्गदर्शन' : 'Nepali Calendar Guide'}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#514541]">
            {locale === 'ne'
              ? 'बिक्रम संवत्, महिना, BS–AD रूपान्तरण, र चाडपर्व निर्धारणबारे पूर्ण मार्गदर्शन पढ्नुहोस्।'
              : 'Read the full guide to Bikram Sambat, its months, BS–AD conversion, and how Nepali festivals are determined.'}
          </p>
          <a href="/nepali-calendar-guide" onClick={(e) => handleLink(e, '/nepali-calendar-guide')} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#A52D25] hover:underline">
            {locale === 'ne' ? 'पूर्ण मार्गदर्शन पढ्नुहोस्' : 'Read the full guide'}
          </a>
        </section>
        <FaqSection faqs={faqs} />
      </div>

      {/* Holidays Drawer (slide-over) */}
      <HolidaysDrawer
        bsYear={year}
        bsMonth={month}
        open={drawerOpen}
        onClose={handleCloseDrawer}
        onSelectDate={handleSelectDate}
      />
    </div>
  );
};
