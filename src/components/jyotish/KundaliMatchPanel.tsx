import React, { useMemo, useState } from 'react';
import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { calculateJyotishChart } from '../../../lib/jyotish/ephemeris.js';
import type { JyotishCalculationResult } from '../../../lib/jyotish/types.js';
import {
  buildMatchProfile,
  matchGunMilan,
  type GunMilanResult,
} from '../../../lib/jyotish/matching.js';
import type { MatchPartnerPayload } from '../../../lib/jyotish/client.js';
import { useLocale } from '../../../contexts/LocaleContext.js';
import { formatLocaleNumber } from '../../../lib/i18n/format.js';
import { RASHIS_I18N } from '../../../lib/i18n/rashis.js';
import { en } from '../../../lib/i18n/en.js';
import { ne } from '../../../lib/i18n/ne.js';
import type { Locale } from '../../../lib/i18n/types.js';
import { useMatchReading } from '../../../hooks/useMatchReading.js';
import {
  BirthDetailsFields,
  buildPartnerBirthDetails,
  createPartnerFormState,
  type PartnerFormState,
} from './BirthDetailsFields.js';
import { GunMilanScoreCard } from './GunMilanScoreCard.js';
import { AshtaKootaTable } from './AshtaKootaTable.js';
import { MatchInsightsPanel } from './MatchInsightsPanel.js';
import { MatchQaBox } from './MatchQaBox.js';

function clientChart(result: JyotishCalculationResult) {
  return {
    lagnaRashiIndex: result.houses.lagnaRashiIndex,
    moonRashiIndex: result.planets.find((planet) => planet.graha === 'Moon')?.rashiIndex,
    sunRashiIndex: result.planets.find((planet) => planet.graha === 'Sun')?.rashiIndex,
    ayanamshaDegrees: result.ayanamshaDegrees,
  };
}

function PartnerSummaryCard({
  label,
  partner,
  locale,
  t,
}: {
  label: string;
  partner: GunMilanResult['partnerA'];
  locale: Locale;
  t: ReturnType<typeof useLocale>['t'];
}) {
  const dictionary = locale === 'ne' ? ne : en;
  const rashiName = (index: number) =>
    locale === 'ne' ? RASHIS_I18N[index]?.nameNe : RASHIS_I18N[index]?.nameEn;
  const nakshatraName = dictionary.calendar.nakshatra.names[locale][partner.profile.moonNakshatraIndex]
    ?? partner.profile.moonNakshatraName;

  return (
    <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#A52D25]">{label}</p>
      <ul className="mt-2 space-y-1.5 text-sm text-[#514541]">
        <li>
          {t('kundali.match.moonLine', {
            nakshatra: nakshatraName,
            pada: formatLocaleNumber(partner.profile.moonPada, locale, { useGrouping: false }),
            rashi: rashiName(partner.profile.moonRashiIndex) ?? '',
          })}
        </li>
        <li>
          {t('kundali.match.lagnaLine', {
            rashi: rashiName(partner.profile.lagnaRashiIndex) ?? '',
          })}
        </li>
        <li>
          {t('kundali.match.marsLine', {
            rashi: rashiName(partner.profile.marsRashiIndex) ?? '',
            house: formatLocaleNumber(partner.profile.marsHouseFromLagna, locale, { useGrouping: false }),
          })}
        </li>
      </ul>
    </div>
  );
}

export const KundaliMatchPanel: React.FC = () => {
  const { locale, t } = useLocale();
  const [formA, setFormA] = useState<PartnerFormState>(() => createPartnerFormState(locale));
  const [formB, setFormB] = useState<PartnerFormState>(() => createPartnerFormState(locale));
  const [result, setResult] = useState<GunMilanResult | null>(null);
  const [payloads, setPayloads] = useState<{ a: MatchPartnerPayload; b: MatchPartnerPayload } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const {
    reading,
    loading: readingLoading,
    error: readingError,
    generateReading,
    history,
    asking,
    askError,
    submitQuestion,
    authoritativeScore,
  } = useMatchReading({
    partnerA: payloads?.a ?? null,
    partnerB: payloads?.b ?? null,
    language: locale,
    locale,
  });

  const displayResult = useMemo(
    () => authoritativeScore ?? result,
    [authoritativeScore, result],
  );

  const calculate = () => {
    setError(null);
    setIsCalculating(true);
    // Clear stale output so a failed recalculation never leaves an old score visible.
    setResult(null);
    setPayloads(null);
    try {
      const birthDetailsA = buildPartnerBirthDetails(formA);
      const birthDetailsB = buildPartnerBirthDetails(formB);
      if (!birthDetailsA || !birthDetailsB) {
        setError(t('errors.invalidBirthDetails'));
        return;
      }

      const chartA = calculateJyotishChart(birthDetailsA, {
        ayanamshaMode: 'lahiri',
        referenceNow: new Date(),
      });
      const chartB = calculateJyotishChart(birthDetailsB, {
        ayanamshaMode: 'lahiri',
        referenceNow: new Date(),
      });

      const localResult = matchGunMilan(
        buildMatchProfile(chartA),
        buildMatchProfile(chartB),
      );

      setResult(localResult);
      setPayloads({
        a: { birthDetails: birthDetailsA, chart: clientChart(chartA) },
        b: { birthDetails: birthDetailsB, chart: clientChart(chartB) },
      });
    } catch {
      setError(t('errors.matchFailed'));
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <div className="mt-8 min-w-0 max-w-full" role="tabpanel" id="kundali-panel-match" aria-labelledby="kundali-tab-match">
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <section className="surface-raised min-w-0 p-6">
          <BirthDetailsFields
            idPrefix="match-partner-a"
            title={t('kundali.match.partnerA')}
            hint={t('kundali.match.partnerAHint')}
            value={formA}
            onChange={setFormA}
            disabled={isCalculating}
          />
        </section>
        <section className="surface-raised min-w-0 p-6">
          <BirthDetailsFields
            idPrefix="match-partner-b"
            title={t('kundali.match.partnerB')}
            hint={t('kundali.match.partnerBHint')}
            value={formB}
            onChange={setFormB}
            disabled={isCalculating}
          />
        </section>
      </div>

      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-[#A52D25]/25 bg-[#F8F3ED] px-4 py-3 text-sm text-[#241D1B]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={calculate} disabled={isCalculating} className="button-primary">
          {isCalculating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
          )}
          {isCalculating ? t('kundali.match.calculating') : t('kundali.match.calculate')}
        </button>
        {!displayResult && (
          <p className="text-sm text-[#514541]">{t('kundali.match.emptyScore')}</p>
        )}
      </div>

      {displayResult && (
        <div className="mt-8 space-y-8" aria-live="polite" aria-atomic="true">
          <GunMilanScoreCard result={displayResult} />

          <section className="surface-raised p-6" aria-labelledby="match-summary-heading">
            <h2 id="match-summary-heading" className="font-display text-xl font-semibold text-[#241D1B]">
              {t('kundali.match.summaryTitle')}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <PartnerSummaryCard
                label={t('kundali.match.partnerA')}
                partner={displayResult.partnerA}
                locale={locale}
                t={t}
              />
              <PartnerSummaryCard
                label={t('kundali.match.partnerB')}
                partner={displayResult.partnerB}
                locale={locale}
                t={t}
              />
            </div>
          </section>

          <AshtaKootaTable result={displayResult} />

          <div className="grid gap-8 lg:grid-cols-2">
            <MatchInsightsPanel
              reading={reading}
              loading={readingLoading}
              error={readingError}
              onGenerate={() => { void generateReading(); }}
            />
            <MatchQaBox
              history={history}
              asking={asking}
              error={askError}
              onAsk={submitQuestion}
            />
          </div>
        </div>
      )}
    </div>
  );
};
