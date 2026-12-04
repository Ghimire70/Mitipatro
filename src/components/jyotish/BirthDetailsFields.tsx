import React from 'react';
import { Calendar, Clock, MapPin, Moon, Sun } from 'lucide-react';
import { ALL_LOCATIONS } from '../../../lib/jyotish/locations.js';
import type { BirthDetails } from '../../../lib/jyotish/types.js';
import { bsToAd, getTodayNepal } from '../../../lib/bsConverter.js';
import type { Locale } from '../../../lib/i18n/types.js';
import { useLocale } from '../../../contexts/LocaleContext.js';

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const AD_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const BS_MIN_YEAR = 2000;
export const BS_MAX_YEAR = 2090;

export interface PartnerFormState {
  useBs: boolean;
  adDate: string;
  bsYear: string;
  bsMonth: string;
  bsDay: string;
  birthTime: string;
  locationName: string;
}

export function createPartnerFormState(locale: Locale): PartnerFormState {
  const today = getTodayNepal();
  return {
    useBs: locale === 'ne',
    adDate: '2000-01-01',
    bsYear: String(today.bs.year),
    bsMonth: String(today.bs.month).padStart(2, '0'),
    bsDay: String(today.bs.day).padStart(2, '0'),
    birthTime: '06:00',
    locationName: 'Kathmandu',
  };
}

/**
 * Validate one partner form and build BirthDetails.
 * Limits match the single-kundali form: BS 2000–2090, month 1–12, day 1–32,
 * and a 24-hour HH:MM time.
 */
export function buildPartnerBirthDetails(form: PartnerFormState): BirthDetails | null {
  if (!TIME_RE.test(form.birthTime)) return null;

  const location =
    ALL_LOCATIONS.find((item) => item.name === form.locationName) ?? ALL_LOCATIONS[0];
  if (!location) return null;

  if (form.useBs) {
    const year = Number(form.bsYear);
    const month = Number(form.bsMonth);
    const day = Number(form.bsDay);
    if (!/^\d{4}$/.test(form.bsYear) || !/^\d{1,2}$/.test(form.bsMonth) || !/^\d{1,2}$/.test(form.bsDay)) {
      return null;
    }
    if (year < BS_MIN_YEAR || year > BS_MAX_YEAR || month < 1 || month > 12 || day < 1 || day > 32) {
      return null;
    }
    let ad: { year: number; month: number; day: number };
    try {
      const converted = bsToAd(year, month, day);
      ad = { year: converted.year, month: converted.month, day: converted.day };
    } catch {
      return null;
    }
    return {
      birthDateAd: ad,
      birthDateBs: { year, month, day },
      birthTime: form.birthTime,
      timeZone: location.timezone,
      location,
    };
  }

  const match = AD_DATE_RE.exec(form.adDate);
  if (!match) return null;
  return {
    birthDateAd: {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
    },
    birthDateBs: null,
    birthTime: form.birthTime,
    timeZone: location.timezone,
    location,
  };
}

interface BirthDetailsFieldsProps {
  idPrefix: string;
  title: string;
  hint: string;
  value: PartnerFormState;
  onChange: (next: PartnerFormState) => void;
  disabled?: boolean;
  invalid?: boolean;
}

const inputClass =
  'mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30 shadow-xs disabled:cursor-not-allowed disabled:opacity-60';
const labelClass = 'block text-xs font-medium text-[#514541]';

export const BirthDetailsFields: React.FC<BirthDetailsFieldsProps> = ({
  idPrefix,
  title,
  hint,
  value,
  onChange,
  disabled = false,
  invalid = false,
}) => {
  const { t } = useLocale();
  const update = (patch: Partial<PartnerFormState>) => onChange({ ...value, ...patch });

  return (
    <div className={invalid ? 'rounded-xl ring-1 ring-[#A52D25]/25' : undefined}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg font-semibold text-[#241D1B]">{title}</h3>
        <span className="text-xs text-[#514541]">{hint}</span>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="segmented-control" role="group" aria-label={t('kundali.match.dateSystem.ad')}>
          <button
            type="button"
            onClick={() => update({ useBs: false })}
            aria-pressed={!value.useBs}
            disabled={disabled}
            className={`segmented-control__item ${!value.useBs ? 'segmented-control__item--active' : ''}`}
          >
            <Sun className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {t('kundali.match.dateSystem.ad')}
          </button>
          <button
            type="button"
            onClick={() => update({ useBs: true })}
            aria-pressed={value.useBs}
            disabled={disabled}
            className={`segmented-control__item ${value.useBs ? 'segmented-control__item--active' : ''}`}
          >
            <Moon className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {t('kundali.match.dateSystem.bs')}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {value.useBs ? (
          <>
            <div>
              <label htmlFor={`${idPrefix}-bs-year`} className={labelClass}>
                {t('kundali.bsYear')}
              </label>
              <input
                id={`${idPrefix}-bs-year`}
                type="text"
                inputMode="numeric"
                value={value.bsYear}
                disabled={disabled}
                onChange={(event) => update({ bsYear: event.target.value.replace(/\D/g, '') })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor={`${idPrefix}-bs-month`} className={labelClass}>
                  {t('kundali.bsMonth')}
                </label>
                <input
                  id={`${idPrefix}-bs-month`}
                  type="text"
                  inputMode="numeric"
                  value={value.bsMonth}
                  disabled={disabled}
                  onChange={(event) => update({ bsMonth: event.target.value.replace(/\D/g, '') })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${idPrefix}-bs-day`} className={labelClass}>
                  {t('kundali.bsDay')}
                </label>
                <input
                  id={`${idPrefix}-bs-day`}
                  type="text"
                  inputMode="numeric"
                  value={value.bsDay}
                  disabled={disabled}
                  onChange={(event) => update({ bsDay: event.target.value.replace(/\D/g, '') })}
                  className={inputClass}
                />
              </div>
            </div>
          </>
        ) : (
          <div>
            <label htmlFor={`${idPrefix}-ad-date`} className={labelClass}>
              <Calendar className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {t('kundali.birthDate')} ({t('kundali.match.dateSystem.ad')})
            </label>
            <input
              id={`${idPrefix}-ad-date`}
              type="date"
              value={value.adDate}
              disabled={disabled}
              onChange={(event) => update({ adDate: event.target.value })}
              className={inputClass}
            />
          </div>
        )}

        <div>
          <label htmlFor={`${idPrefix}-time`} className={labelClass}>
            <Clock className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            {t('kundali.birthTime')}
          </label>
          <input
            id={`${idPrefix}-time`}
            type="time"
            value={value.birthTime}
            disabled={disabled}
            onChange={(event) => update({ birthTime: event.target.value })}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`${idPrefix}-location`} className={labelClass}>
            <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            {t('kundali.birthPlace')}
          </label>
          <select
            id={`${idPrefix}-location`}
            value={value.locationName}
            disabled={disabled}
            onChange={(event) => update({ locationName: event.target.value })}
            className={inputClass}
          >
            {ALL_LOCATIONS.map((item) => (
              <option key={item.name} value={item.name}>{item.name}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
