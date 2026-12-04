import React from 'react';
import type { GrahaId, HouseCusps, PlanetPosition } from '../../../lib/jyotish/types.js';
import { RASHIS_I18N } from '../../../lib/i18n/rashis.js';
import { useLocale } from '../../../contexts/LocaleContext.js';

const GRAHA_SHORT: Record<GrahaId, string> = {
  Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke',
};

interface Props {
  planets: PlanetPosition[];
  houses: HouseCusps;
}

export const SouthIndianChart: React.FC<Props> = ({ planets, houses }) => {
  const { locale } = useLocale();
  const lagna = houses.lagnaRashiIndex;
  // South Indian: signs fixed, houses/rashis placed in fixed cells. Aries at top row 2nd cell etc.
  // Standard layout (rows/cols 0-based in 4x4 grid): 
  // [Pisces, Aries, Taurus, Gemini]
  // [Aquarius,  center , Cancer]
  // [Capricorn, center , Leo]
  // [Sagittarius, Scorpio, Libra, Virgo]
  const signCells: Array<{ sign: number; row: number; col: number }> = [
    { sign: 11, row: 0, col: 0 }, { sign: 0, row: 0, col: 1 }, { sign: 1, row: 0, col: 2 }, { sign: 2, row: 0, col: 3 },
    { sign: 10, row: 1, col: 0 }, { sign: 3, row: 1, col: 3 },
    { sign: 9, row: 2, col: 0 }, { sign: 4, row: 2, col: 3 },
    { sign: 8, row: 3, col: 0 }, { sign: 7, row: 3, col: 1 }, { sign: 6, row: 3, col: 2 }, { sign: 5, row: 3, col: 3 },
  ];
  const cellSize = 75;
  const planetsInSign = (signIndex: number) => planets.filter((p) => p.rashiIndex === signIndex).map((p) => GRAHA_SHORT[p.graha] + (p.isRetrograde ? 'ᴿ' : ''));
  const signLabel = (idx: number) => (locale === 'ne' ? RASHIS_I18N[idx]?.nameNe ?? String(idx + 1) : RASHIS_I18N[idx]?.nameEn?.slice(0, 3) ?? String(idx + 1));

  return (
    <section className="surface-raised" aria-labelledby="south-indian-chart-heading">
      <h3 id="south-indian-chart-heading" className="font-display text-lg font-semibold text-[#241D1B]">{locale === 'ne' ? 'दक्षिण भारतीय कुण्डली (D1)' : 'South Indian Chart (D1)'}</h3>
      <p className="mt-1 text-xs text-[#514541]">{locale === 'ne' ? 'राशि स्थिर छन्; लग्न चिन्ह गरिएको छ।' : 'Signs are fixed; Lagna is marked.'}</p>
      <div className="mt-4 mx-auto max-w-[420px]">
        <svg viewBox="0 0 300 300" className="w-full h-auto" role="img" aria-label={locale === 'ne' ? 'दक्षिण भारतीय कुण्डली चार्ट' : 'South Indian Kundali chart'}>
          <rect x="1" y="1" width="298" height="298" fill="#FFFCF8" stroke="#E9DED7" strokeWidth="2" />
          {/* grid */}
          {[0,1,2,3,4].map((i) => <line key={`v${i}`} x1={i*cellSize} y1="0" x2={i*cellSize} y2="300" stroke="#D6C7BD" strokeWidth="1" />)}
          {[0,1,2,3,4].map((i) => <line key={`h${i}`} x1="0" y1={i*cellSize} x2="300" y2={i*cellSize} stroke="#D6C7BD" strokeWidth="1" />)}
          {/* center block */}
          <rect x={cellSize} y={cellSize} width={cellSize*2} height={cellSize*2} fill="#F8F3ED" stroke="#D6C7BD" strokeWidth="1" />
          <text x="150" y="145" textAnchor="middle" fontSize="11" fill="#241D1B" fontWeight="700">{locale === 'ne' ? 'राशि' : 'Rashi'}</text>
          <text x="150" y="162" textAnchor="middle" fontSize="9" fill="#514541">D1</text>
          {signCells.map(({ sign, row, col }) => {
            const x = col * cellSize;
            const y = row * cellSize;
            const pls = planetsInSign(sign);
            const isLagna = sign === lagna;
            return (
              <g key={sign}>
                <text x={x + 4} y={y + 12} fontSize="8" fill={isLagna ? '#A52D25' : '#82756F'} fontWeight={isLagna ? '700' : '400'}>{signLabel(sign)}{isLagna ? (locale === 'ne' ? ' (ल)' : ' (La)') : ''}</text>
                <text x={x + cellSize / 2} y={y + 38} textAnchor="middle" fontSize="8" fill="#241D1B">{pls.slice(0, 3).join(' ')}</text>
                <text x={x + cellSize / 2} y={y + 50} textAnchor="middle" fontSize="8" fill="#241D1B">{pls.slice(3).join(' ')}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="mt-2 text-[11px] text-[#82756F]">{locale === 'ne' ? 'संक्षेप: Su सूर्य, Mo चन्द्र, Ma मंगल, Me बुध, Ju गुरु, Ve शुक्र, Sa शनि, Ra राहु, Ke केतु, ᴿ वक्री, (ल) लग्न।' : 'Legend: Su Sun, Mo Moon, Ma Mars, Me Mercury, Ju Jupiter, Ve Venus, Sa Saturn, Ra Rahu, Ke Ketu, ᴿ retrograde, (La) Lagna.'}</p>
    </section>
  );
};
