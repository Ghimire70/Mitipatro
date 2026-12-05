import React from 'react';
import { Sparkles, Users } from 'lucide-react';
import { useLocale } from '../../../contexts/LocaleContext.js';

export type KundaliMode = 'single' | 'match';

interface KundaliModeTabsProps {
  mode: KundaliMode;
  onChange: (mode: KundaliMode) => void;
  idPrefix?: string;
}

export const KundaliModeTabs: React.FC<KundaliModeTabsProps> = ({
  mode,
  onChange,
  idPrefix = 'kundali',
}) => {
  const { t } = useLocale();
  const singleId = `${idPrefix}-tab-single`;
  const matchId = `${idPrefix}-tab-match`;
  const singlePanelId = `${idPrefix}-panel-single`;
  const matchPanelId = `${idPrefix}-panel-match`;

  return (
    <div
      className="segmented-control max-w-full w-full sm:w-auto"
      role="tablist"
      aria-label={t('kundali.match.modes.label')}
    >
      <button
        type="button"
        role="tab"
        id={singleId}
        aria-selected={mode === 'single'}
        aria-controls={singlePanelId}
        onClick={() => onChange('single')}
        className={`segmented-control__item flex-1 sm:flex-none min-w-0 ${mode === 'single' ? 'segmented-control__item--active' : ''}`}
      >
        <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
        {t('kundali.match.modes.single')}
      </button>
      <button
        type="button"
        role="tab"
        id={matchId}
        aria-selected={mode === 'match'}
        aria-controls={matchPanelId}
        onClick={() => onChange('match')}
        className={`segmented-control__item flex-1 sm:flex-none min-w-0 ${mode === 'match' ? 'segmented-control__item--active' : ''}`}
      >
        <Users className="mr-2 h-4 w-4" aria-hidden="true" />
        {t('kundali.match.modes.match')}
      </button>
    </div>
  );
};
