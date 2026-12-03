import React, { useEffect, useRef, useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { BS_MONTHS, WEEKDAYS } from '../../lib/bsData';
import type { CalendarCellData } from '../../lib/bsConverter';
import { useLocale } from '../../contexts/LocaleContext';
import { formatLocaleNumber, formatLocaleYear } from '../../lib/i18n/format';

interface EditorialCalendarCellProps {
  cell: CalendarCellData;
  bsYear: number;
  bsMonth: number;
  eventsOnDay: string[];
  hasPublicHoliday: boolean;
  isToday: boolean;
  isSelected: boolean;
  elementInfo?: {
    tithiName?: string;
    tithiIndex?: number;
    paksha?: 'shukla' | 'krishna';
    nakshatraName?: string;
  };
  onSelect: (bsDay: number) => void;
}

export const EditorialCalendarCell: React.FC<EditorialCalendarCellProps> = ({
  cell,
  bsYear,
  bsMonth,
  eventsOnDay,
  hasPublicHoliday,
  isToday,
  isSelected,
  elementInfo,
  onSelect,
}) => {
  const { locale, t } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLButtonElement>(null);

  // Close the day-detail popover on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const { bsDay, bsDayNe, adDay, adMonthShort, weekday, isSaturday } = cell;
  const isFirstOfBsMonth = bsDay === 1;
  const isFirstOfAdMonth = adDay === 1;
  const showAdLabel = isFirstOfBsMonth || isFirstOfAdMonth;

  const weekdayMeta = WEEKDAYS[weekday];

  const isFestive = eventsOnDay.some((e) => !hasPublicHoliday);

  const cellState =
    isToday
      ? 'calendar-cell--today'
      : isSelected
        ? 'calendar-cell--selected'
        : hasPublicHoliday
          ? 'calendar-cell--holiday'
          : isFestive
            ? 'calendar-cell--festival'
            : isSaturday
              ? 'calendar-cell--saturday'
              : '';

  return (
    <button
      type="button"
      role="gridcell"
      ref={containerRef}
      aria-selected={isSelected}
      aria-label={
        [
          `${BS_MONTHS[bsMonth - 1][locale === 'ne' ? 'ne' : 'en']} ${formatLocaleNumber(bsDay, locale)}, ${formatLocaleYear(bsYear, locale)} ${locale === 'ne' ? 'वि.सं.' : 'BS'}`,
          `${adMonthShort} ${formatLocaleNumber(adDay, locale)}, ${formatLocaleYear(cell.adYear, locale)}`,
          weekdayMeta[locale === 'ne' ? 'ne' : 'en'],
          isToday ? (locale === 'ne' ? 'आज' : 'Today') : '',
          eventsOnDay.length > 0 ? `Holiday: ${eventsOnDay.join(', ')}` : '',
        ].filter(Boolean).join(', ')
      }
      onClick={() => {
        onSelect(bsDay);
        setIsOpen(true);
      }}
      className={`group relative flex flex-col justify-between p-2 sm:p-3 transition-all duration-200 sm:min-h-[152px] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C23A30] calendar-cell-base ${cellState} ${
        isToday ? 'pulse-today' : ''
      }`}
    >
      {/* Cell header: BS numeral + Devanagari numeral */}
      <div className="flex items-start justify-between gap-1 mb-1">
        <span
          className={`calendar-cell-number font-mono text-lg font-bold leading-none sm:text-xl ${
            isToday || isSaturday || hasPublicHoliday || isSelected
              ? 'text-[#A52D25]'
              : 'text-[#241D1B]'
          }`}
        >
          {bsDay}
        </span>
        <span className="calendar-cell-devanagari text-[10px] font-bold leading-none text-[#82756F]/70 tabular-nums sm:text-xs">
          {bsDayNe}
        </span>
      </div>

      {/* Today badge */}
      {isToday && (
        <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#A52D25] text-[10px] font-bold text-white shadow-xs ring-1 ring-inset ring-white backdrop-blur-sm">
          <CalendarIcon className="h-3 w-3" aria-hidden="true" />
          आज
        </span>
      )}

      {/* Holiday / festival labels */}
      <div className="mt-1.5 flex w-full flex-col gap-0.5 text-[10px] leading-tight">
        {eventsOnDay.map((eventName, idx) => (
          <span
            key={idx}
            className={`calendar-event-label font-medium ${
              hasPublicHoliday
                ? 'calendar-event-label--holiday'
                : isFestive
                  ? 'calendar-event-label--festival'
                  : 'calendar-event-label--muted'
            }`}
            title={eventName}
          >
            {eventName}
          </span>
        ))}
        {eventsOnDay.length === 0 && isSaturday && (
          <span className="calendar-event-label calendar-event-label--muted italic">{t('calendar.weeklyRest')}</span>
        )}
      </div>

      {/* Tithi info (panchanga) */}
      {elementInfo?.tithiName && (
        <span
          className="calendar-cell-tithi mt-1"
          title={`${locale === 'ne' ? 'तिथि' : 'Tithi'}: ${elementInfo.tithiName} ${elementInfo.paksha ? `(${elementInfo.paksha})` : ''}`}
        >
          {elementInfo.tithiName}
        </span>
      )}

      {/* AD date at bottom right */}
      <div className="mt-auto flex w-full items-end justify-between pt-1">
        <span
          className={`calendar-ad-date ${
            showAdLabel ? 'text-[#82756F]/70' : 'text-[#82756F]/40'
          }`}
        >
          {showAdLabel ? `${adMonthShort} ${adDay}` : adDay}
        </span>
      </div>

      {/* Day-detail popover — anchored below the cell, compact horizontal card */}
      {elementInfo && isOpen && (
        <div
          className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-30 w-[16rem] max-w-[calc(100vw-1.5rem)] rounded-xl border border-[#E9DED7] bg-[#FFFFFF] px-3 py-2.5 shadow-glass text-xs"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-bold text-[#241D1B] whitespace-nowrap">
              {BS_MONTHS[bsMonth - 1][locale === 'ne' ? 'ne' : 'en']} {formatLocaleNumber(bsDay, locale)}, {formatLocaleYear(bsYear, locale)} {locale === 'ne' ? 'वि.सं.' : 'BS'}
            </p>
            <p className="font-mono text-[10px] text-[#82756F] tabular-nums whitespace-nowrap">
              {adMonthShort} {formatLocaleNumber(adDay, locale)}, {formatLocaleYear(cell.adYear, locale)}
            </p>
          </div>
          <p className="mt-1 text-[10px] text-[#82756F]">
            {weekdayMeta[locale === 'ne' ? 'ne' : 'en']} · {locale === 'ne' ? 'तिथि' : 'Tithi'}: {elementInfo.tithiName}
            {elementInfo.paksha ? ` (${elementInfo.paksha})` : ''}
          </p>
          {elementInfo.nakshatraName && (
            <p className="mt-0.5 text-[10px] text-[#82756F]">
              {locale === 'ne' ? 'नक्षत्र' : 'Nakshatra'}: {elementInfo.nakshatraName}
            </p>
          )}
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[#E9DED7] border border-[#E9DED7]" />
        </div>
      )}
    </button>
  );
};
