import React from 'react';
import type { GrahaId, HouseCusps, PlanetPosition } from '../../../lib/jyotish/types.js';
import { RASHIS_I18N } from '../../../lib/i18n/rashis.js';
import { useLocale, type TranslationKey } from '../../../contexts/LocaleContext.js';

const GRAHA_SHORT_KEY: Record<GrahaId, TranslationKey> = {
  Sun: 'kundali.extra.grahaSun',
  Moon: 'kundali.extra.grahaMoon',
  Mars: 'kundali.extra.grahaMars',
  Mercury: 'kundali.extra.grahaMercury',
  Jupiter: 'kundali.extra.grahaJupiter',
  Venus: 'kundali.extra.grahaVenus',
  Saturn: 'kundali.extra.grahaSaturn',
  Rahu: 'kundali.extra.rahu',
  Ketu: 'kundali.extra.ketu',
};

interface Props {
  planets: PlanetPosition[];
  houses: HouseCusps;
}

export const NorthIndianChart: React.FC<Props> = ({ planets, houses }) => {
  const { locale, t } = useLocale();
  // North Indian: houses are fixed positions; sign numbers rotate based on lagna.
  // House 1 is lagna rashi.
  const lagna = houses.lagnaRashiIndex;
  const houseSign = (house: number) => ((lagna + house - 1) % 12) + 1; // 1..12 sign number
  const housePlanets = (house: number) => {
    const signIndex = (lagna + house - 1) % 12;
    return planets
      .filter((p) => p.rashiIndex === signIndex)
      .map((p) => t(GRAHA_SHORT_KEY[p.graha]) + (p.isRetrograde ? t('kundali.extra.retrogradeMark') : ''));
  };

  // Polygon centers for 12 houses in North Indian diamond (viewBox 0 0 300 300)
  const centers: Record<number, [number, number]> = {
    1: [150, 75], 2: [75, 37], 3: [37, 75], 4: [75, 150],
    5: [37, 225], 6: [75, 263], 7: [150, 225], 8: [225, 263],
    9: [263, 225], 10: [225, 150], 11: [263, 75], 12: [225, 37],
  };
  const signLabel = (signNum: number) => {
    const idx = signNum - 1;
    return locale === 'ne' ? (RASHIS_I18N[idx]?.nameNe ?? String(signNum)) : (RASHIS_I18N[idx]?.nameEn ?? String(signNum));
  };

  return (
    <section className="surface-raised min-w-0 max-w-full overflow-hidden" aria-labelledby="north-indian-chart-heading">
      <h3 id="north-indian-chart-heading" className="font-display text-lg font-semibold text-[#241D1B]">{t('kundali.extra.northIndianChart')}</h3>
      <div className="mt-4 mx-auto max-w-[420px] min-w-0 max-w-full">
        <svg viewBox="0 0 300 300" className="w-full h-auto" role="img" aria-label={t('kundali.extra.northIndianChart')}>
          <rect x="1" y="1" width="298" height="298" fill="#F8F3ED" stroke="#E9DED7" strokeWidth="2" />
          <polygon points="150,0 300,150 150,300 0,150" fill="none" stroke="#E9DED7" strokeWidth="1.5" />
          <line x1="0" y1="0" x2="300" y2="300" stroke="#E9DED7" strokeWidth="1.5" />
          <line x1="300" y1="0" x2="0" y2="300" stroke="#E9DED7" strokeWidth="1.5" />
          {Array.from({ length: 12 }, (_, i) => i + 1).map((house) => {
            const [cx, cy] = centers[house];
            const signNum = houseSign(house);
            const pls = housePlanets(house);
            return (
              <g key={house}>
                <text x={cx} y={cy - 10} textAnchor="middle" fontSize="10" fill="#A52D25" fontWeight="700">{signLabel(signNum)}</text>
                <text x={cx} y={cy + 4} textAnchor="middle" fontSize="8" fill="#514541">{pls.join(' ') || ''}</text>
                <text x={cx} y={cy + 18} textAnchor="middle" fontSize="7" fill="#514541">{t('kundali.house')} {house}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="mt-2 text-[11px] text-[#514541]">{t('kundali.extra.legend')}</p>
    </section>
  );
};
