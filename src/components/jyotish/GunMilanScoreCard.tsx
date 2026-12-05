import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import type { GunMilanResult, MatchTier } from '../../../lib/jyotish/matching.js';
import { useLocale } from '../../../contexts/LocaleContext.js';
import { formatLocaleNumber } from '../../../lib/i18n/format.js';

interface GunMilanScoreCardProps {
  result: GunMilanResult;
}

const TIER_COLOR: Record<MatchTier, string> = {
  // Vermilion & Warm Ivory; no green, no black/charcoal.
  low: '#A52D25',
  fair: '#8F221B',
  good: '#A52D25',
  excellent: '#8F221B',
};

const PILL_STYLES = {
  active: 'border-[#A52D25]/25 bg-[#F8F3ED] text-[#241D1B]',
  cancelled: 'border-[#A52D25]/25 bg-[#F8F3ED] text-[#A52D25]',
  none: 'border-[#E9DED7] bg-[#F8F3ED] text-[#514541]',
} as const;

export const GunMilanScoreCard: React.FC<GunMilanScoreCardProps> = ({ result }) => {
  const { locale, t } = useLocale();
  const percent = Math.max(0, Math.min(100, result.percentage));
  const tierColor = TIER_COLOR[result.tier];
  const totalLabel = formatLocaleNumber(result.totalPoints, locale, {
    maximumFractionDigits: 1,
    minimumFractionDigits: Number.isInteger(result.totalPoints) ? 0 : 1,
  });
  const percentLabel = formatLocaleNumber(percent, locale, { maximumFractionDigits: 0 });
  const maxLabel = formatLocaleNumber(result.maxPoints, locale, { useGrouping: false });

  const nadiTone = result.doshas.nadi.present
    ? result.doshas.nadi.cancelled ? 'cancelled' : 'active'
    : 'none';
  const bhakootTone = result.doshas.bhakoot.present
    ? result.doshas.bhakoot.cancelled ? 'cancelled' : 'active'
    : 'none';

  const nadiCancellation = result.doshas.nadi.cancellation === 'same_nakshatra_different_rashi'
    ? t('kundali.match.cancellations.sameNakshatra')
    : null;
  const bhakootCancellation = result.doshas.bhakoot.cancellation === 'same_sign_lord'
    ? t('kundali.match.cancellations.sameLord')
    : result.doshas.bhakoot.cancellation === 'friendly_sign_lords'
      ? t('kundali.match.cancellations.friendlyLords')
      : null;

  const manglikStatus = result.manglik.status === 'both'
    ? t('kundali.match.manglik.both')
    : result.manglik.status === 'one'
      ? t('kundali.match.manglik.one')
      : t('kundali.match.manglik.none');

  const partnerManglik = [
    { label: t('kundali.match.partnerA'), assessment: result.manglik.partnerA },
    { label: t('kundali.match.partnerB'), assessment: result.manglik.partnerB },
  ].filter((entry) => entry.assessment.severity !== 'none');

  return (
    <section className="surface-raised min-w-0 max-w-full p-6" aria-labelledby="gun-milan-score-heading">
      <h2 id="gun-milan-score-heading" className="font-display text-xl font-semibold text-[#241D1B]">
        {t('kundali.match.scoreTitle')}
      </h2>

      <div className="mt-5 grid min-w-0 gap-6 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-start">
        <div className="text-center">
          <svg
            viewBox="0 0 140 84"
            className="mx-auto h-28 w-full max-w-[220px]"
            role="img"
            aria-label={`${totalLabel} / ${maxLabel} · ${percentLabel}% · ${t(`kundali.match.tiers.${result.tier}`)}`}
          >
            <path
              d="M 18 74 A 52 52 0 0 1 122 74"
              fill="none"
              stroke="#E9DED7"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M 18 74 A 52 52 0 0 1 122 74"
              fill="none"
              stroke={tierColor}
              strokeWidth="12"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${percent} 100`}
            />
          </svg>
          <p className="-mt-6 font-display text-4xl font-semibold tabular-nums text-[#241D1B]">
            {totalLabel}
          </p>
          <p className="mt-1 text-sm text-[#514541]">
            {t('kundali.match.scoreOf', { max: maxLabel })}
          </p>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold"
              style={{ borderColor: `${tierColor}40`, backgroundColor: `${tierColor}12`, color: tierColor }}
            >
              {t(`kundali.match.tiers.${result.tier}`)}
            </span>
            <span className="text-sm text-[#514541]">
              {t('kundali.match.percentLabel', { percent: percentLabel })}
            </span>
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#514541]">
              {t('kundali.match.doshaTitle')}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${PILL_STYLES[nadiTone]}`}>
                {result.doshas.nadi.present && !result.doshas.nadi.cancelled
                  ? <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  : <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                {t('kundali.match.doshas.nadi')}
                {' · '}
                {!result.doshas.nadi.present
                  ? t('kundali.match.doshas.none')
                  : result.doshas.nadi.cancelled
                    ? t('kundali.match.doshas.cancelled')
                    : t('kundali.match.doshas.active')}
              </span>

              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${PILL_STYLES[bhakootTone]}`}>
                {result.doshas.bhakoot.present && !result.doshas.bhakoot.cancelled
                  ? <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  : <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                {t('kundali.match.doshas.bhakoot')}
                {' · '}
                {!result.doshas.bhakoot.present
                  ? t('kundali.match.doshas.none')
                  : result.doshas.bhakoot.cancelled
                    ? t('kundali.match.doshas.cancelled')
                    : t('kundali.match.doshas.active')}
              </span>

              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${result.doshas.gana.low ? PILL_STYLES.active : PILL_STYLES.none}`}>
                {t('kundali.match.doshas.gana')}
                {' · '}
                {result.doshas.gana.low ? t('kundali.match.doshas.active') : t('kundali.match.doshas.none')}
              </span>
            </div>

            {(nadiCancellation || bhakootCancellation) && (
              <p className="mt-2 text-xs text-[#A52D25]">
                {[nadiCancellation, bhakootCancellation].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>

          <div className="mt-4 rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#514541]">
              {t('kundali.match.manglik.title')}
            </p>
            <p className="mt-1 text-sm font-semibold text-[#241D1B]">{manglikStatus}</p>
            {partnerManglik.length > 0 && (
              <ul className="mt-2 space-y-1 text-xs text-[#514541]">
                {partnerManglik.map((entry) => (
                  <li key={entry.label}>
                    <span className="font-semibold">{entry.label}:</span>{' '}
                    {entry.assessment.severity === 'partial'
                      ? t('kundali.match.manglik.partial')
                      : t('kundali.match.manglik.full')}
                    {' · '}
                    {entry.assessment.isManglik
                      ? t('kundali.match.manglik.active')
                      : t('kundali.match.manglik.cancelled')}
                    {' · '}
                    {t('kundali.match.manglik.house', {
                      house: formatLocaleNumber(entry.assessment.marsHouseFromLagna, locale, { useGrouping: false }),
                    })}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <p className="mt-5 text-xs leading-5 text-[#514541]">{t('kundali.match.disclaimer')}</p>
    </section>
  );
};
