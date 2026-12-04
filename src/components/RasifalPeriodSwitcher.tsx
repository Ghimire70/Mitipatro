import React from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import type { RashifalPeriod } from '../../lib/rashifalRoute';

const PERIODS: RashifalPeriod[] = ['daily', 'weekly', 'monthly', 'yearly'];

export const RashifalPeriodSwitcher: React.FC<{
  period: RashifalPeriod;
  rashiId?: string;
  bsYear?: number;
  bsMonth?: number;
  onNavigate: (path: string) => void;
}> = ({ period, rashiId, bsYear, bsMonth, onNavigate }) => {
  const { t } = useLocale();
  const label = (p: RashifalPeriod) => t(`routes.rashifalPeriod.${p}`);
  return (
    <div className="mt-4 flex min-w-0 flex-wrap gap-2" role="tablist" aria-label={t('routes.rashifalPeriodLabel')}>
      {PERIODS.map((p) => {
        const active = p === period;
        const suffix = rashiId ? `/${rashiId}` : '';
        let href = p === 'daily' ? `/rashifal${suffix}` : `/rashifal/${p}${suffix}`;
        if (p === 'monthly' && bsYear && bsMonth && rashiId) href = `/rashifal/monthly/${bsYear}/${bsMonth}/${rashiId}`;
        else if (p === 'monthly' && bsYear && bsMonth) href = `/rashifal/monthly`; // month/year without rashi uses panel state; keep simple
        if (p === 'yearly' && bsYear && rashiId) href = `/rashifal/yearly/${bsYear}/${rashiId}`;
        return (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onNavigate(href)}
            className={`rounded-lg border px-3 py-2 text-sm font-semibold ${active ? 'border-[#A52D25] bg-[#F8F3ED] text-[#A52D25]' : 'border-[#E9DED7] bg-[#FFFFFF] text-[#514541] hover:border-[#A52D25]'}`}
          >
            {label(p)}
          </button>
        );
      })}
    </div>
  );
};
