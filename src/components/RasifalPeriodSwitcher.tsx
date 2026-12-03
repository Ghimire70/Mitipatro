import React from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import type { RashifalPeriod } from '../../lib/rashifalRoute';

const PERIODS: RashifalPeriod[] = ['daily', 'weekly', 'monthly', 'yearly'];

export const RashifalPeriodSwitcher: React.FC<{
  period: RashifalPeriod;
  rashiId?: string;
  onNavigate: (path: string) => void;
}> = ({ period, rashiId, onNavigate }) => {
  const { t } = useLocale();
  const label = (p: RashifalPeriod) => t(`routes.rashifalPeriod.${p}`);
  return (
    <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label={t('routes.rashifalPeriodLabel')}>
      {PERIODS.map((p) => {
        const active = p === period;
        const suffix = rashiId ? `/${rashiId}` : '';
        const href = p === 'daily' ? `/rashifal${suffix}` : `/rashifal/${p}${suffix}`;
        return (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onNavigate(href)}
            className={`rounded-lg border px-3 py-2 text-sm font-semibold ${active ? 'border-[#A52D25] bg-[#FDF2EF] text-[#84251F]' : 'border-stone-200 bg-white text-stone-700 hover:border-[#A52D25]'}`}
          >
            {label(p)}
          </button>
        );
      })}
    </div>
  );
};
