import React, { useMemo, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useLocale } from '../../contexts/LocaleContext';
import { formatDigits, formatLocaleNumber, formatLocaleYear } from '../../lib/i18n/format';
import { RASHIS, getRashiById, type RashiId, type RashiMeta, type HoroscopeRecord } from '../../lib/rashifal';
import {
  computeRashifalEngine,
  moonPositionFromSign,
} from '../../lib/rashifalEngine.js';
import { RASHIFAL_READINGS, type RashifalReading } from '../../lib/rashifalReadings.js';
import { getTodayNepal } from '../../lib/bsConverter.js';


interface RasifalSectionProps {
  nowMs?: number;
  onNavigate: (path: string) => void;
}

export const RasifalSection: React.FC<RasifalSectionProps> = ({ nowMs, onNavigate }) => {
  const { locale, t } = useLocale();
  const today = useMemo(
    () => getTodayNepal(nowMs !== undefined ? new Date(nowMs) : undefined),
    [nowMs],
  );

  const [selectedRashiId, setSelectedRashiId] = useState<RashiId>('mesha');

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  const bsYear = today.bs.year;
  const bsMonth = today.bs.month;
  const bsDay = today.bs.day;

  const engineResult = computeRashifalEngine(bsYear, bsMonth, bsDay, 'mesha');
  const moonRashiIndex = engineResult.moonRashiIndex;

  const { reading, position } = useMemo(() => {
    const rashiMeta = RASHIS.find((r) => r.id === selectedRashiId);
    if (!rashiMeta) return { reading: null as RashifalReading | null, position: 1 };
    const position = moonPositionFromSign(rashiMeta.order - 1, moonRashiIndex);
    const reading = RASHIFAL_READINGS.find(
      (r) => r.position === position && r.variant === 'a',
    );
    const approvedReading =
      reading &&
      reading.approved === true &&
      reading.source === 'original-editorial' &&
      reading.textNe.trim().length > 0
        ? reading
        : null;
    return { reading: approvedReading, position };
  }, [bsYear, bsMonth, bsDay, moonRashiIndex, selectedRashiId]);

  const activeRashi: RashiMeta = RASHIS.find((r) => r.id === selectedRashiId) || RASHIS[0];

  const periodTitle = t('routes.rashifalPeriod.daily');
  const coverageLabel = `${formatLocaleYear(engineResult.adYear, locale)}-${formatDigits(String(engineResult.adMonth).padStart(2, '0'), locale)}-${formatDigits(String(engineResult.adDay).padStart(2, '0'), locale)}`;

  const rashiDetailUrl = `/rashifal/${activeRashi.id}`;

  return (
    <section
      aria-labelledby="rasifal-section-heading"
      className="min-w-0 max-w-full overflow-hidden rounded-xl border border-[#E9DED7] bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-stone-200 pb-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#A52D25]" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[#A52D25]">
              {t('navigation.rashifal')}
            </span>
          </div>
          <h2
            id="rasifal-section-heading"
            className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#241D1B] sm:text-3xl"
          >
            {periodTitle} ({coverageLabel})
          </h2>
          <p className="mt-1 text-sm text-[#514541]">
            {locale === 'ne'
              ? `${today.bs.monthNameNe} ${formatLocaleNumber(today.bs.day, locale, { useGrouping: false })}, ${formatLocaleYear(today.bs.year, locale)} ${t('kundali.match.dateSystem.bs')}`
              : `${today.bs.monthNameEn} ${formatLocaleNumber(today.bs.day, locale, { useGrouping: false })}, ${formatLocaleYear(today.bs.year, locale)} ${t('kundali.match.dateSystem.bs')}`}
          </p>
        </div>

        <a
          href="/rashifal"
          onClick={(e) => handleLink(e, '/rashifal')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#A52D25] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#8F221B] self-start sm:self-auto shrink-0"
        >
          {t('navigation.rashifal')}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      {/* Selected Rashi Highlight Card */}
      <div className="mt-5 min-w-0 rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E9DED7] pb-4">
          <div className="min-w-0">
            <h3 className="font-display text-2xl font-bold text-[#241D1B]">
              {locale === 'ne' ? activeRashi.nameNe : activeRashi.nameEn}
            </h3>
            <p className="mt-1 text-xs font-semibold text-[#A52D25] uppercase tracking-wider">
              {periodTitle} · {coverageLabel}
            </p>
            {locale === 'ne' ? (
              <p className="mt-1 text-xs text-[#514541]">
                <strong className="text-[#241D1B]">{activeRashi.rulingPlanetNe}</strong> · <strong className="text-[#241D1B]">{activeRashi.elementNe}</strong> · <strong className="text-[#241D1B]">{activeRashi.symbolNe}</strong>
              </p>
            ) : null}
          </div>

          <a
            href={rashiDetailUrl}
            onClick={(e) => handleLink(e, rashiDetailUrl)}
            className="text-xs font-semibold text-[#A52D25] hover:underline self-start sm:self-auto shrink-0"
          >
            {periodTitle} →
          </a>
        </div>

        {reading ? (
          <div className="mt-4 min-w-0 max-w-full space-y-3 break-words [overflow-wrap:anywhere]">
            <p className="text-base leading-relaxed text-[#241D1B] font-sans">
              {locale === 'en' && reading.textEn?.trim() ? reading.textEn : reading.textNe}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
              <span className="font-semibold text-[#241D1B]">{t('routes.rashifalLuckyColor')}:</span>
              <span className="font-medium text-[#A52D25]">{locale === 'en' && reading.luckyColorEn?.trim() ? reading.luckyColorEn : reading.luckyColorNe?.trim() ? reading.luckyColorNe : t('common.notAvailable')}</span>
              <span className="font-semibold text-[#241D1B]">{t('routes.rashifalLuckyNumber')}:</span>
              <span className="font-medium text-[#A52D25]">{reading.luckyNumber !== undefined && Number.isFinite(Number(reading.luckyNumber)) ? formatLocaleNumber(Number(reading.luckyNumber), locale, { useGrouping: false }) : t('common.notAvailable')}</span>
            </div>
          </div>
        ) : (
          <div className="mt-4 min-w-0 max-w-full rounded-md border border-[#E9DED7] bg-white p-4 text-sm text-[#514541] break-words">
            <p className="font-medium text-[#241D1B]">{t('routes.rashifalEditorialUnavailable')}</p>
          </div>
        )}
      </div>
    </section>
  );
};
