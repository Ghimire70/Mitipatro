import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Sparkles } from 'lucide-react';
import { getTodayNepal, bsToAd, toDevanagariDigits } from '../../lib/bsConverter';
import { BS_MONTHS } from '../../lib/bsData';
import { useLocale } from '../../contexts/LocaleContext';
import { formatLocaleYear, formatLocaleNumber } from '../../lib/i18n/format';

interface EditorialHeroProps {
  bsYear: number;
  bsMonth: number;
  nowMs?: number;
  onJumpToToday: () => void;
  onOpenHolidays: () => void;
  onNavigate: (path: string) => void;
  monthSlug: string;
  rashifalIndexingEnabled?: boolean;
}

export const EditorialHero: React.FC<EditorialHeroProps> = ({
  bsYear,
  bsMonth,
  nowMs,
  onJumpToToday,
  onOpenHolidays,
  onNavigate,
  monthSlug,
  rashifalIndexingEnabled = false,
}) => {
  const [nepalTime, setNepalTime] = useState<string>('');
  const today = getTodayNepal(nowMs !== undefined ? new Date(nowMs) : undefined);
  const { locale } = useLocale();
  const isCurrent = today.bs.year === bsYear && today.bs.month === bsMonth;
  const refDay = isCurrent ? today.bs.day : 1;
  const refWeekday = isCurrent
    ? today.weekday.en
    : ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][
        new Date(Date.UTC(bsToAd(bsYear, bsMonth, refDay).year, bsToAd(bsYear, bsMonth, refDay).month - 1, bsToAd(bsYear, bsMonth, refDay).day)).getUTCDay()
      ];

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kathmandu',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).formatToParts(now);
      const h = parts.find((p) => p.type === 'hour')!.value;
      const m = parts.find((p) => p.type === 'minute')!.value;
      const s = parts.find((p) => p.type === 'second')!.value;
      setNepalTime(`${h}:${m}:${s} NPT`);
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    id.unref?.();
    return () => clearInterval(id);
  }, []);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  const monthMeta = BS_MONTHS[bsMonth - 1];
  const refAdDate = bsToAd(bsYear, bsMonth, refDay);
  const gregorianDate = `${refAdDate.monthShortEn} ${refAdDate.day}, ${refAdDate.year}`;

  return (
    <header className="mb-6 glass-surface--regular glass-edge-highlight border-b border-white/60 pb-10 shadow-ambient">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-8 w-full">
          <div className="flex items-center gap-2 rounded-full border border-[#A52D25]/20 bg-[#FDF2EF]/70 px-3 py-1.5 text-[10px] font-bold tracking-wider text-[#A52D25] uppercase backdrop-blur-sm shadow-xs">
            <span className="font-devanagari">{locale === 'ne' ? 'आजको मिति' : 'AAJA KO MITI'}</span>
            <span className="mx-1 opacity-50">·</span>
            <span className="text-[#84251F] font-devanagari">{locale === 'ne' ? 'एशिया/काठमाडौं (UTC+०५:४५)' : 'ASIA/KATHMANDU (UTC+05:45)'}</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl leading-[1.08] tracking-tight text-[#241D1B]">
            {locale === 'ne'
              ? `${monthMeta.ne} ${formatLocaleYear(bsYear, locale)} वि.सं. पात्रो`
              : `${monthMeta.en} ${formatLocaleYear(bsYear, locale)} Nepali Calendar`}
          </h1>
          <p className="text-base sm:text-lg text-[#514541] font-normal leading-relaxed max-w-md">
            {locale === 'ne' ? 'आज हो' : 'Today is'}{' '}
            <span className="font-semibold text-[#A52D25] whitespace-nowrap shrink-0">
              {locale === 'ne'
                ? `${monthMeta.ne} ${toDevanagariDigits(refDay)}, ${formatLocaleYear(bsYear, locale)} वि.सं.`
                : `${monthMeta.en} ${formatLocaleNumber(refDay, locale)}, ${formatLocaleYear(bsYear, locale)} BS`}
            </span>{' '}
            <span className="font-devanagari text-[#82756F] whitespace-nowrap shrink-0">
              ({locale === 'ne' ? toDevanagariDigits(refDay) : formatLocaleNumber(refDay, locale)}, {formatLocaleYear(bsYear, locale)})
            </span>{' '}
            <span className="text-[#82756F] mx-1">·</span>{' '}
            <span className="font-medium text-[#241D1B] whitespace-nowrap shrink-0">
              {locale === 'ne' ? today.weekday.ne : refWeekday}
            </span>{' '}
            <span className="font-devanagari text-[#82756F] whitespace-nowrap shrink-0">
              ({today.weekday.ne})
            </span>
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row items-center gap-2 shrink-0 lg:w-64 w-full md:w-auto">
          <button
            type="button"
            onClick={onJumpToToday}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold rounded-xl shadow-sm transition-all active:scale-[0.985] whitespace-nowrap shrink-0 min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isCurrent
                ? 'bg-[#241D1B] text-white focus-visible:outline-[#241D1B]'
                : 'bg-[#A52D25] text-white hover:bg-[#84251F] focus-visible:outline-[#C23A30]'
            }`}
          >
            <span>{locale === 'ne' ? 'आजमा जानुहोस्' : 'Jump to Today'}</span>
            <span aria-hidden="true" className="text-base leading-none">↓</span>
          </button>
          <button
            type="button"
            onClick={onOpenHolidays}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#241D1B] bg-[#FFFFFF] border border-[#E9DED7] rounded-xl hover:bg-[#F8F3ED] hover:border-[#A52D25] transition-colors whitespace-nowrap shrink-0 min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C23A30]"
          >
            <Sparkles className="w-4 h-4 text-[#A52D25]" aria-hidden="true" />
            <span>{locale === 'ne' ? `${formatLocaleYear(bsYear, locale)} वि.सं. सार्वजनिक बिदा` : `${formatLocaleYear(bsYear, locale)} Public Holidays`}</span>
          </button>
          {rashifalIndexingEnabled && (
            <a
              href="/rashifal"
              onClick={(e) => handleLink(e, '/rashifal')}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#A52D25] bg-[#FDF2EF]/80 border border-[#A52D25]/30 rounded-xl hover:bg-[#F8E4E0] hover:border-[#A52D25] transition-colors whitespace-nowrap shrink-0 min-h-[48px] focus-visible:outline-none"
            >
              <Sparkles className="w-4 h-4 text-[#A52D25]" aria-hidden="true" />
              <span>दैनिक राशिफल</span>
            </a>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#82756F]">
        <svg className="w-4 h-4 text-[#82756F]/70 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 14" />
        </svg>
        <span>{locale === 'ne' ? 'ग्रेगोरियन:' : 'Gregorian:'} <strong className="font-medium text-[#241D1B] whitespace-nowrap shrink-0">{gregorianDate}</strong></span>
        <span aria-hidden="true" className="mx-1 opacity-40">·</span>
        <span>{locale === 'ne' ? 'नेपाल समय:' : 'Nepal Time:'} <strong id="npt-clock" className="font-mono font-medium text-[#A52D25] tabular-nums whitespace-nowrap shrink-0">{nepalTime}</strong></span>
      </div>
    </header>
  );
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
