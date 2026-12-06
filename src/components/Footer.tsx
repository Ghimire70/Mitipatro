import React from 'react';
import { CURRENT_BS_YEAR, PUBLISHED_BS_YEARS } from '../../lib/bsData';

import { getTodayNepal } from '../../lib/bsConverter';
import { useLocale } from '../../contexts/LocaleContext';
import { formatLocaleNumber } from '../../lib/i18n/format';

interface FooterProps {
  nowMs?: number;
  onNavigate: (path: string) => void;
  rashifalIndexingEnabled?: boolean;
  panchangIndexingEnabled?: boolean;
  jyotishIndexingEnabled?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  nowMs,
  onNavigate,
  rashifalIndexingEnabled = false,
  panchangIndexingEnabled = false,
  jyotishIndexingEnabled = false,
}) => {
  const { locale, t } = useLocale();
  const copyrightYear = getTodayNepal(nowMs !== undefined ? new Date(nowMs) : undefined).ad.year;
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="print-hidden mt-16 glass-surface--subtle glass-edge-highlight border-t border-white/60 shadow-xs">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid min-w-0 max-w-full grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="font-display text-xl font-bold text-[#241D1B]"
            >
              MitiPatro
            </a>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#514541]">
              {t('footer.description')}
            </p>
            <p className="mt-4 text-xs text-[#82756F]">
              {t('footer.range')}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-[#82756F]">
              {t('footer.calendarsTools')}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#514541]">
              <li>
                <a href="/aaja-ko-miti" onClick={(e) => handleLink(e, '/aaja-ko-miti')} className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.today')}
                </a>
              </li>
              {rashifalIndexingEnabled && (
                <li>
                  <a href="/rashifal" onClick={(e) => handleLink(e, '/rashifal')} className="text-[#A52D25] hover:underline transition-colors whitespace-nowrap shrink-0">
                    {t('footer.rashifal')}
                  </a>
                </li>
              )}
              {panchangIndexingEnabled && (
                <li>
                  <a href="/panchang" onClick={(e) => handleLink(e, '/panchang')} className="text-[#A52D25] hover:underline transition-colors">
                    {t('footer.panchang')}
                  </a>
                </li>
              )}
              {jyotishIndexingEnabled && (
                <li>
                  <a href="/kundali" onClick={(e) => handleLink(e, '/kundali')} className="text-[#A52D25] hover:underline transition-colors whitespace-nowrap shrink-0">
                    {t('footer.kundali')}
                  </a>
                </li>
              )}
              <li>
                <a href="/date-converter" onClick={(e) => handleLink(e, '/date-converter')} className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.converter')}
                </a>
              </li>
              <li>
                <a href="/bs-date-difference" onClick={(e) => handleLink(e, '/bs-date-difference')} className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.dateDifference')}
                </a>
              </li>
              <li>
                <a href="/bs-age-calculator" onClick={(e) => handleLink(e, '/bs-age-calculator')} className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.ageCalculator')}
                </a>
              </li>
              <li>
                <a href="/nepali-numbers" onClick={(e) => handleLink(e, '/nepali-numbers')} className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.numberConverter')}
                </a>
              </li>
              {PUBLISHED_BS_YEARS.map((yr) => (
                <li key={yr}>
                  <a href={`/calendar/${yr}`} onClick={(e) => handleLink(e, `/calendar/${yr}`)} className="text-[#A52D25] hover:underline transition-colors">
                    {t('footer.calendarYear')} {formatLocaleNumber(yr, locale, { useGrouping: false })} BS
                  </a>
                </li>
              ))}
              <li>
                <a href={`/holidays/${CURRENT_BS_YEAR}`} onClick={(e) => handleLink(e, `/holidays/${CURRENT_BS_YEAR}`)} className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.publicHolidays')} {formatLocaleNumber(CURRENT_BS_YEAR, locale, { useGrouping: false })} BS
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-[#82756F]">
              {t('footer.editorialPolicies')}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#514541]">
              <li className="min-w-0">
                <a href="/nepali-calendar-guide" onClick={(e) => handleLink(e, '/nepali-calendar-guide')} className="min-w-0 max-w-full break-words text-[#A52D25] hover:underline transition-colors">
                  {t('footer.calendarGuide')}
                </a>
              </li>
              <li className="min-w-0">
                <a href="/blog" onClick={(e) => handleLink(e, '/blog')} className="min-w-0 max-w-full break-words text-[#A52D25] hover:underline transition-colors">
                  {locale === 'ne' ? 'ब्लग' : 'Blog'}
                </a>
              </li>
              <li className="min-w-0">
                <a href="/faq" onClick={(e) => handleLink(e, '/faq')} className="min-w-0 max-w-full break-words text-[#A52D25] hover:underline transition-colors">
                  {locale === 'ne' ? 'प्रश्नोत्तर (FAQ)' : 'FAQ'}
                </a>
              </li>
              <li>
                <a href="/about" onClick={(e) => handleLink(e, '/about')} className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.about')}
                </a>
              </li>
              <li>
                <a href="/contact" onClick={(e) => handleLink(e, '/contact')} className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.contact')}
                </a>
              </li>
              <li>
                <a href="/privacy" onClick={(e) => handleLink(e, '/privacy')} className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.privacy')}
                </a>
              </li>
              <li>
                <a href="/terms" onClick={(e) => handleLink(e, '/terms')} className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.terms')}
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" className="text-[#A52D25] hover:underline transition-colors">
                  {t('footer.sitemap')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-[#E9DED7] pt-8 text-xs text-[#82756F] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© {formatLocaleNumber(copyrightYear, locale)} MitiPatro. {t('footer.copyright')}</p>
          <p>{t('footer.timezone')}</p>
        </div>
      </div>
    </footer>
  );
};
