import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Sparkles, Users } from 'lucide-react';
import { ALL_LOCATIONS } from '../../lib/jyotish/locations.js';
import { KundaliModeTabs, type KundaliMode } from './jyotish/KundaliModeTabs.js';
import { useLocale } from '../../contexts/LocaleContext.js';

interface KundaliDashboardCardProps {
  onNavigate: (path: string) => void;
}

/**
 * Dashboard quick-entry card for the Kundali feature.
 * Collects a single set of quick birth details (or switches to the
 * couples Gun Milan match flow) and hands off to the /kundali workspace.
 */
export const KundaliDashboardCard: React.FC<KundaliDashboardCardProps> = ({
  onNavigate,
}) => {
  const { t } = useLocale();
  const [mode, setMode] = useState<KundaliMode>('single');
  const [adDate, setAdDate] = useState('');
  const [birthTime, setBirthTime] = useState('06:00');
  const [birthPlace, setBirthPlace] = useState('Kathmandu');

  const primaryActionLabel =
    mode === 'single' ? t('kundali.calculate') : t('kundali.match.calculate');

  const handlePrimaryAction = () => {
    if (mode === 'single') {
      const params = new URLSearchParams();
      params.set('dateSystem', 'ad');
      if (adDate) params.set('adDate', adDate);
      params.set('birthTime', birthTime);
      params.set('birthPlace', birthPlace);
      const query = params.toString();
      onNavigate(query ? `/kundali?${query}` : '/kundali');
      return;
    }
    onNavigate('/kundali?tab=match');
  };

  const isSingleEntryComplete = mode !== 'single' || adDate.trim().length > 0;

  const inputClass =
    'mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#C23A30]/30 shadow-xs';

  const labelClass = 'block text-xs font-medium text-[#82756F]';

  return (
    <section
      aria-labelledby="dashboard-kundali-heading"
      className="surface-raised p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E9DED7] bg-[#F8F3ED] text-[#A52D25]">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2
            id="dashboard-kundali-heading"
            className="font-display text-xl font-semibold text-[#241D1B]"
          >
            {t('kundali.dashboard.heading')}
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#514541]">
            {t('kundali.dashboard.description')}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <KundaliModeTabs mode={mode} onChange={setMode} idPrefix="kundali-dashboard" />
      </div>

      {mode === 'single' ? (
        <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="dashboard-kundali-ad-date" className={labelClass}>
              <Calendar className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {t('kundali.birthDate')} ({t('kundali.match.dateSystem.ad')})
            </label>
            <input
              id="dashboard-kundali-ad-date"
              type="date"
              value={adDate}
              onChange={(event) => setAdDate(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="dashboard-kundali-time" className={labelClass}>
              <Clock className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {t('kundali.birthTime')}
            </label>
            <input
              id="dashboard-kundali-time"
              type="time"
              value={birthTime}
              onChange={(event) => setBirthTime(event.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="dashboard-kundali-place" className={labelClass}>
              <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {t('kundali.birthPlace')}
            </label>
            <select
              id="dashboard-kundali-place"
              value={birthPlace}
              onChange={(event) => setBirthPlace(event.target.value)}
              className={inputClass}
            >
              {ALL_LOCATIONS.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4">
          <p className="text-sm text-[#514541]">{t('kundali.match.emptyScore')}</p>
        </div>
      )}

      <div className="mt-5">
        <button
          type="button"
          onClick={handlePrimaryAction}
          disabled={!isSingleEntryComplete}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#A52D25] px-5 py-3 text-sm font-semibold text-[#F8F3ED] transition-colors hover:bg-[#8F221B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C23A30] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {mode === 'single' ? (
            <>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {t('kundali.calculate')}
            </>
          ) : (
            <>
              <Users className="h-4 w-4" aria-hidden="true" />
              {t('kundali.match.calculate')}
            </>
          )}
        </button>
      </div>
    </section>
  );
};
