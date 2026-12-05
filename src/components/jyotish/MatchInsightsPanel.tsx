import React from 'react';
import { AlertCircle, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import type { MatchReadingResponse } from '../../../lib/jyotish/client.js';
import { useLocale } from '../../../contexts/LocaleContext.js';

interface MatchInsightsPanelProps {
  reading: MatchReadingResponse | null;
  loading: boolean;
  error: string | null;
  onGenerate: () => void;
}

export const MatchInsightsPanel: React.FC<MatchInsightsPanelProps> = ({
  reading,
  loading,
  error,
  onGenerate,
}) => {
  const { t } = useLocale();

  return (
    <section className="surface-raised min-w-0 max-w-full p-6" aria-labelledby="match-insights-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="match-insights-heading" className="font-display text-xl font-semibold text-[#241D1B]">
          {t('kundali.match.insightsTitle')}
        </h2>
        <Sparkles className="h-5 w-5 text-[#A52D25]" aria-hidden="true" />
      </div>

      {error && !loading && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-[#A52D25]/25 bg-[#F8F3ED] px-4 py-3 text-sm text-[#241D1B]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {t('kundali.match.insightsUnavailable')}
            <span className="mt-1 block text-xs text-[#241D1B]/80">{error}</span>
          </span>
        </div>
      )}

      {!reading && !loading && (
        <div className="mt-4">
          <button type="button" onClick={onGenerate} className="button-primary">
            <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
            {t('kundali.match.generateInsights')}
          </button>
        </div>
      )}

      {loading && (
        <div className="mt-4 flex items-center gap-2 text-sm text-[#514541]" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          {t('kundali.match.generatingInsights')}
        </div>
      )}

      {reading && (
        <div className="mt-4 space-y-5">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#514541]">
              {t('kundali.match.verdictTitle')}
            </h3>
            <p className="mt-1.5 text-sm leading-6 text-[#241D1B]">{reading.overallVerdict}</p>
          </div>

          {reading.strengths.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#514541]">
                {t('kundali.match.strengthsTitle')}
              </h3>
              <ul className="mt-1.5 space-y-1.5 text-sm leading-6 text-[#241D1B]">
                {reading.strengths.map((item, index) => (
                  <li key={`strength-${index}`} className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A52D25]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {reading.challenges.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#514541]">
                {t('kundali.match.challengesTitle')}
              </h3>
              <ul className="mt-1.5 space-y-1.5 text-sm leading-6 text-[#241D1B]">
                {reading.challenges.map((item, index) => (
                  <li key={`challenge-${index}`} className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A52D25]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {reading.doshaGuidance && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#514541]">
                {t('kundali.match.doshaGuidanceTitle')}
              </h3>
              <p className="mt-1.5 text-sm leading-6 text-[#241D1B]">{reading.doshaGuidance}</p>
            </div>
          )}

          {reading.practicalAdvice.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#514541]">
                {t('kundali.match.adviceTitle')}
              </h3>
              <ul className="mt-1.5 space-y-1.5 text-sm leading-6 text-[#241D1B]">
                {reading.practicalAdvice.map((item, index) => (
                  <li key={`advice-${index}`} className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A52D25]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button type="button" onClick={onGenerate} className="button-secondary" disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
            {t('kundali.match.regenerateInsights')}
          </button>
        </div>
      )}
    </section>
  );
};
