import React from 'react';
import type { GunMilanResult, KootaId } from '../../../lib/jyotish/matching.js';
import { useLocale } from '../../../contexts/LocaleContext.js';
import type { TranslationKey } from '../../../contexts/LocaleContext.js';
import { formatLocaleNumber } from '../../../lib/i18n/format.js';

interface AshtaKootaTableProps {
  result: GunMilanResult;
}

export const KOOTA_LABEL: Record<KootaId, TranslationKey> = {
  varna: 'kundali.match.kootaNames.varna',
  vashya: 'kundali.match.kootaNames.vashya',
  tara: 'kundali.match.kootaNames.tara',
  yoni: 'kundali.match.kootaNames.yoni',
  grahaMaitri: 'kundali.match.kootaNames.grahaMaitri',
  gana: 'kundali.match.kootaNames.gana',
  bhakoot: 'kundali.match.kootaNames.bhakoot',
  nadi: 'kundali.match.kootaNames.nadi',
};

function barColor(points: number, maxPoints: number): string {
  if (points <= 0) return '#A52D25';
  if (points >= maxPoints) return '#8F221B';
  return '#A52D25';
}

export const AshtaKootaTable: React.FC<AshtaKootaTableProps> = ({ result }) => {
  const { locale, t } = useLocale();

  return (
    <section className="surface-raised min-w-0 max-w-full overflow-hidden p-6" aria-labelledby="ashta-koota-heading">
      <h2 id="ashta-koota-heading" className="font-display text-xl font-semibold text-[#241D1B]">
        {t('kundali.match.kootaTitle')}
      </h2>

      <table className="mt-4 w-full max-w-full table-fixed border-collapse text-sm">
        <caption className="sr-only">{t('kundali.match.kootaTitle')}</caption>
        <tbody>
          {result.kootas.map((koota) => {
            const ratio = koota.maxPoints > 0 ? (koota.points / koota.maxPoints) * 100 : 0;
            const pointsLabel = formatLocaleNumber(koota.points, locale, {
              maximumFractionDigits: 1,
              minimumFractionDigits: Number.isInteger(koota.points) ? 0 : 1,
            });
            const maxLabel = formatLocaleNumber(koota.maxPoints, locale, { useGrouping: false });
            return (
              <tr key={koota.id} className="border-t border-[#E9DED7] first:border-t-0">
                <th scope="row" className="min-w-0 w-2/5 py-3 pr-3 text-left font-semibold break-words text-[#241D1B]">
                  {t(KOOTA_LABEL[koota.id])}
                </th>
                <td className="py-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E9DED7]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.max(0, Math.min(100, ratio))}%`, backgroundColor: barColor(koota.points, koota.maxPoints) }}
                    />
                  </div>
                </td>
                <td className="w-24 min-w-0 py-3 pl-3 text-right tabular-nums text-[#514541]">
                  {t('kundali.match.pointsOf', { points: pointsLabel, max: maxLabel })}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
};
