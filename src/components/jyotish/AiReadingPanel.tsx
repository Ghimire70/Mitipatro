import React from 'react';
import { AlertCircle, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import type { JyotishClientChart } from '../../../lib/jyotish/client.js';
import type { BirthDetails } from '../../../lib/jyotish/types.js';
import { useJyotishReading } from '../../../hooks/useJyotishReading.js';
import { useLocale } from '../../../contexts/LocaleContext';

export interface GrahaDignityBadge {
  graha: string;
  rashiName: string;
  status: 'exalted' | 'debilitated' | 'own_sign' | 'moolatrikona' | 'friendly' | 'neutral' | 'enemy';
}

export interface AiReadingPanelProps {
  birthDetails: BirthDetails | null;
  chart?: JyotishClientChart;
  language?: string;
  grahaDignities?: GrahaDignityBadge[];
  sadeSatiStatus?: {
    isActive: boolean;
    phase: 'first' | 'second' | 'third' | 'none';
    currentSaturnRashiName: string;
    phaseStartAd?: string;
    phaseEndAd?: string;
    phaseStartBs?: string;
    phaseEndBs?: string;
    phaseStartKathmandu?: string;
    phaseEndKathmandu?: string;
  } | null;
}

const ReadingSection: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => (
  <article className="rounded-lg border border-[#E9DED7] bg-[#FFFFFF] p-5 shadow-xs">
    <h3 className="font-display text-lg font-semibold text-[#241D1B]">{title}</h3>
    <div className="mt-2 text-sm leading-7 text-[#514541]">{children}</div>
  </article>
);

export const AiReadingPanel: React.FC<AiReadingPanelProps> = ({
  birthDetails,
  chart,
  language = 'en',
  grahaDignities = [],
  sadeSatiStatus,
}) => {
  const { locale, t } = useLocale();
  const {
    fullReading,
    loading,
    error,
    generateReading,
  } = useJyotishReading({ birthDetails, chart, language: locale, locale });

  return (
    <section
      aria-labelledby="ai-jyotish-reading-heading"
      className="surface-raised"
    >
      <div className="flex flex-col gap-4 border-b border-[#E9DED7] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#A52D25]" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A52D25]">
              {t('jyotish.aiTitle')}
            </p>
          </div>
          <h2
            id="ai-jyotish-reading-heading"
            className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#241D1B]"
          >
            {t('jyotish.traditionalGuidance')}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => void generateReading()}
          disabled={loading || !birthDetails}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#A52D25] px-4 py-2 text-sm font-semibold text-white border border-[#A52D25] transition-all hover:bg-[#84251F] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C23A30] shadow-sm"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{fullReading ? t('jyotish.regenerate') : t('kundali.generateReading')}</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex flex-col gap-3 rounded-lg border border-[#A52D25]/30 bg-[#FDF2EF] px-4 py-3 text-sm text-[#84251F] sm:flex-row sm:items-center sm:justify-between shadow-xs"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void generateReading()}
            disabled={loading || !birthDetails}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 self-start rounded-lg border border-[#A52D25]/30 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#84251F] hover:bg-[#F8E4E0]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {t('jyotish.retry')}
          </button>
        </div>
      )}

      {loading && (
        <div className="mt-5 grid gap-4" aria-label={t('jyotish.loading')} aria-busy="true">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="animate-pulse rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-5">
              <div className="h-5 w-40 rounded bg-[#E9DED7]" />
              <div className="mt-3 space-y-2">
                <div className="h-3.5 rounded bg-[#E9DED7]" />
                <div className="h-3.5 w-5/6 rounded bg-[#E9DED7]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && fullReading && (
        <div className="mt-5 space-y-5">
          {(fullReading.detectedYogas.length > 0 ||
            grahaDignities.length > 0 ||
            sadeSatiStatus) && (
            <div className="flex flex-wrap gap-2" aria-label={t('jyotish.chartIndicators')}>
              {fullReading.detectedYogas.map((yoga) => (
                <span
                  key={yoga}
                  className="rounded-full border border-[#A52D25]/20 bg-[#FDF2EF] px-3 py-1 text-xs font-semibold text-[#84251F]"
                >
                  Yoga: {yoga}
                </span>
              ))}
              {grahaDignities.map((dignity) => (
                <span
                  key={`${dignity.graha}-${dignity.status}`}
                  className="rounded-full border border-[#E9DED7] bg-[#F8F3ED] px-3 py-1 text-xs font-medium text-[#514541]"
                >
                  {dignity.graha}: {dignity.status.replace('_', ' ')} ({dignity.rashiName})
                </span>
              ))}
              {sadeSatiStatus && (
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    sadeSatiStatus.isActive
                      ? 'border-[#D99A32]/30 bg-[#F8EEDB] text-[#7A4B0C]'
                      : 'border-[#E9DED7] bg-[#F8F3ED] text-[#514541]'
                  }`}
                  title={locale === 'ne' ? 'चन्द्र राशिबाट गोचर शनि (१२/१/२ भाव) आधारित गणना।' : 'Transit-based calculation: Saturn in 12th/1st/2nd from natal Moon (Lahiri sidereal).'}
                >
                  {t('jyotish.sadeSati')}: {sadeSatiStatus.isActive
                    ? `${sadeSatiStatus.phase} phase`
                    : t('jyotish.notActive')} · Saturn in {sadeSatiStatus.currentSaturnRashiName}
                  {sadeSatiStatus.isActive && (sadeSatiStatus.phaseStartBs || sadeSatiStatus.phaseEndBs) ? ` · ${sadeSatiStatus.phaseStartBs ?? '?'}–${sadeSatiStatus.phaseEndBs ?? '?'} BS` : ''}
                </span>
              )}
            </div>
          )}

          <div className="grid gap-4">
            <ReadingSection title={t('jyotish.overview')}>{fullReading.overview}</ReadingSection>
            <ReadingSection title={t('jyotish.personality')}>
              {fullReading.personalityAndStrengths}
            </ReadingSection>
            <ReadingSection title={t('jyotish.career')}>
              {fullReading.careerAndWealth}
            </ReadingSection>
            <ReadingSection title={t('jyotish.relationships')}>
              {fullReading.relationshipsAndFamily}
            </ReadingSection>
            <ReadingSection title={t('jyotish.dashaTransit')}>
              {fullReading.currentDashaGuidance}
            </ReadingSection>
            <ReadingSection title={t('jyotish.remedies')}>
              {fullReading.practicalRemedies.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5 text-sm text-[#514541] leading-6">
                  {fullReading.practicalRemedies.map((remedy, index) => (
                    <li key={`${index}-${remedy}`}>{remedy}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#514541]">{t('jyotish.noRemedies')}</p>
              )}
            </ReadingSection>
          </div>
        </div>
      )}

      <footer className="mt-6 border-t border-[#E9DED7] pt-4 text-xs leading-5 text-[#82756F]">
        {t('jyotish.disclaimer')}
      </footer>
    </section>
  );
};
