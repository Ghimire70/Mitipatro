import React from 'react';
import { Sparkles, Users } from 'lucide-react';
import { useLocale } from '../../../contexts/LocaleContext.js';

export type KundaliMode = 'single' | 'match';

interface KundaliModeTabsProps {
  mode: KundaliMode;
  onChange: (mode: KundaliMode) => void;
}

export const KundaliModeTabs: React.FC<KundaliModeTabsProps> = ({ mode, onChange }) => {
  const { t } = useLocale();

  return (
    <div
      className="segmented-control w-full sm:w-auto"
      role="tablist"
      aria-label={t('kundali.match.modes.label')}
    >
      <button
        type="button"
        role="tab"
        id="kundali-tab-single"
        aria-selected={mode === 'single'}
        aria-controls="kundali-panel-single"
        onClick={() => onChange('single')}
        className={`segmented-control__item flex-1 sm:flex-none ${mode === 'single' ? 'segmented-control__item--active' : ''}`}
      >
        <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
        {t('kundali.match.modes.single')}
      </button>
      <button
        type="button"
        role="tab"
        id="kundali-tab-match"
        aria-selected={mode === 'match'}
        aria-controls="kundali-panel-match"
        onClick={() => onChange('match')}
        className={`segmented-control__item flex-1 sm:flex-none ${mode === 'match' ? 'segmented-control__item--active' : ''}`}
      >
        <Users className="mr-2 h-4 w-4" aria-hidden="true" />
        {t('kundali.match.modes.match')}
      </button>
    </div>
  );
};
