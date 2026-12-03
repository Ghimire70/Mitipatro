import React, { useCallback, useMemo } from 'react';
import { X } from 'lucide-react';
import { BS_MONTHS, WEEKDAYS } from '../../lib/bsData';
import { adToBs, bsToAd, toDevanagariDigits } from '../../lib/bsConverter';
import { getHolidaysForYear } from '../../lib/holidays';
import { useLocale } from '../../contexts/LocaleContext';
import { formatLocaleNumber } from '../../lib/i18n/format';

interface HolidaysDrawerProps {
  bsYear: number;
  bsMonth: number;
  open: boolean;
  onClose: () => void;
  onSelectDate: (bsYear: number, bsMonth: number, bsDay: number) => void;
}

export const HolidaysDrawer: React.FC<HolidaysDrawerProps> = ({
  bsYear,
  bsMonth,
  open,
  onClose,
  onSelectDate,
}) => {
  const { locale } = useLocale();
  const holidays = useMemo(() => getHolidaysForYear(bsYear), [bsYear]);
  const monthHolidays = useMemo(
    () =>
      holidays.filter((h) => h.bsMonth === bsMonth && h.isPublicHoliday),
    [holidays, bsMonth],
  );

  const handleSelect = useCallback(
    (bsYear: number, bsMonth: number, bsDay: number) => {
      onClose();
      onSelectDate(bsYear, bsMonth, bsDay);
    },
    [onClose, onSelectDate],
  );

  if (!open) return null;

  const monthMeta = BS_MONTHS[bsMonth - 1];

  return (
    <div className="fixed inset-0 z-50 flex" aria-hidden="true">
      <div
        className="absolute inset-0 bg-[#241D1B]/30 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="absolute inset-y-0 right-0 w-full max-w-md bg-[#FFFFFF] border-l border-[#E9DED7] shadow-glass transform transition-transform duration-300 translate-x-full sm:translate-x-0">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E9DED7] bg-[#FFFFFF]">
          <h2 className="font-display text-lg font-bold text-[#241D1B]">
            Public Holidays &mdash; {monthMeta.en} {bsYear} BS
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-[#82756F] hover:bg-[#F8F3ED] hover:text-[#241D1B] focus:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C23A30]"
            aria-label="Close holidays drawer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-4">
          {monthHolidays.length === 0 ? (
            <p className="text-sm text-[#82756F] text-center py-8">
              No public holidays listed for {monthMeta.en} {bsYear} BS.
            </p>
          ) : (
            <ul className="divide-y divide-[#E9DED7]">
              {monthHolidays.map((h) => {
                const ad = bsToAd(h.bsYear, h.bsMonth, h.bsDay);
                const bsMonthMeta = BS_MONTHS[h.bsMonth - 1];
                const adMonthShort = ad.monthShortEn;
                return (
                  <li
                    key={h.id}
                    onClick={() =>
                      handleSelect(h.bsYear, h.bsMonth, h.bsDay)
                    }
                    className="group flex items-center gap-4 px-4 py-3.5 rounded-xl cursor-pointer hover:bg-[#F8F3ED] border border-transparent transition-colors"
                  >
                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <span className="w-8 h-8 rounded-lg bg-[#FDF2EF] border border-[#A52D25]/30 text-[#84251F] flex flex-col items-center justify-center font-serif font-bold text-sm leading-none">
                        {h.bsDay}
                      </span>
                      <span className="text-[10px] font-semibold uppercase text-[#82756F]/70">
                        {bsMonthMeta.en.slice(0, 3)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-display font-bold text-base text-[#241D1B] group-hover:text-[#A52D25] transition-colors">
                        {h.nameEn}
                      </h4>
                      <p className="text-xs text-[#82756F]">{h.nameNe}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-xs font-medium text-[#241D1B]">
                        {adMonthShort} {ad.day}
                      </span>
                      <span className="block text-[11px] text-[#82756F]">
                        {WEEKDAYS[ad.weekday].en.slice(0, 3)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="px-6 py-3 border-t border-[#E9DED7] bg-[#FFFFFF] text-center">
          <p className="text-[10px] font-semibold text-[#82756F] uppercase tracking-tighter">
            Holiday dates are for reference. Confirm with official notices.
          </p>
        </div>
      </div>
    </div>
  );
};
