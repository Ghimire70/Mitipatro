import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { CURRENT_BS_YEAR } from '../../lib/bsData';
import { useLocale } from '../../contexts/LocaleContext';
import { formatLocaleNumber } from '../../lib/i18n/format';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  rashifalIndexingEnabled?: boolean;
  panchangIndexingEnabled?: boolean;
  jyotishIndexingEnabled?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  onNavigate,
  rashifalIndexingEnabled = false,
  panchangIndexingEnabled = false,
  jyotishIndexingEnabled = false,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { locale, toggleLocale, t } = useLocale();

  const navLinks = [
    { label: t('navigation.today'), path: '/aaja-ko-miti' },
    { label: `${t('navigation.calendar')} ${formatLocaleNumber(CURRENT_BS_YEAR, locale, { useGrouping: false })}`, path: `/calendar/${CURRENT_BS_YEAR}` },
    { label: t('navigation.holidays'), path: `/holidays/${CURRENT_BS_YEAR}` },
    ...(rashifalIndexingEnabled ? [{ label: t('navigation.rashifal'), path: '/rashifal' }] : []),
    ...(panchangIndexingEnabled ? [{ label: t('navigation.panchang'), path: '/panchang' }] : []),
    ...(jyotishIndexingEnabled ? [{ label: t('navigation.kundali'), path: '/kundali' }] : []),
    { label: t('navigation.about'), path: '/about' },
    { label: t('navigation.contact'), path: '/contact' },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="print-hidden sticky top-0 z-40 glass-surface--prominent glass-edge-highlight border-b border-white/60 shadow-ambient">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8 h-20">
        {/* Zone 1: Brand wordmark + BS-year badge */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="flex items-center gap-2.5 group focus-visible:outline-none"
        >
          <span className="font-display font-bold text-2xl sm:text-2.5xl tracking-tight text-[#241D1B] group-hover:text-[#A52D25] transition-colors whitespace-nowrap shrink-0">
            MitiPatro
          </span>
          <span className="hidden sm:inline-block inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#84251F] bg-[#FDF2EF]/80 border border-[#A52D25]/25 px-2.5 py-1 rounded-full backdrop-blur-sm shadow-xs">
            <span className="font-devanagari text-xs leading-none">२०८३</span>
            <span className="w-0.5 h-0.5 bg-[#A52D25] rounded-full"></span>
          </span>
        </a>

        {/* Zone 2: Centered nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 text-sm font-medium text-[#514541] whitespace-nowrap shrink-0 lg:gap-3"
        >
          {navLinks.map((item) => {
            const isActive =
              currentPath === item.path ||
              (item.path.startsWith('/calendar/') && currentPath.startsWith('/calendar/')) ||
              (item.path.startsWith('/holidays/') && currentPath.startsWith('/holidays/')) ||
              (item.path === '/rashifal' && currentPath.startsWith('/rashifal'));
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`transition-all duration-150 min-h-[44px] px-3 py-2 rounded-lg focus-visible:outline-none ${
                  isActive
                    ? 'text-[#A52D25] bg-[#F8E4E0]/60 border border-[#A52D25]/30 shadow-xs'
                    : 'text-[#514541] hover:text-[#A52D25] hover:bg-[#FDF2EF]/60'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Locale toggle + mobile menu + converter CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === 'en' ? 'Switch to Nepali' : 'Switch to English'}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#241D1B] hover:bg-[#F8F3ED] hover:border-[#A52D25] transition-colors focus-visible:outline-none"
          >
            {locale === 'en' ? 'EN | नेपाली' : 'नेपाली | EN'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation drawer"
            className="md:hidden inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#241D1B] hover:bg-[#F8F3ED] transition-colors focus-visible:outline-none"
          >
            {t('navigation.holidays')}
          </button>
          <a
            href="/date-converter"
            onClick={(e) => handleLinkClick(e, '/date-converter')}
            className="hidden sm:inline-flex min-h-[46px] items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#A52D25] border border-[#A52D25] rounded-lg shadow-sm hover:bg-[#84251F] hover:border-[#84251F] active:scale-[0.985] whitespace-nowrap shrink-0 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C23A30]"
          >
            {t('navigation.dateConverter')}
          </a>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/60 bg-[#FFFFFF]/95 backdrop-blur-[28px] px-4 py-4 md:hidden shadow-glass"
        >
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                className="flex min-h-[48px] items-center rounded-xl px-4 py-2.5 text-base font-medium text-[#241D1B] hover:bg-[#F8F3ED] hover:text-[#A52D25] transition-colors whitespace-nowrap focus-visible:outline-none"
              >
                {item.label}
              </a>
            ))}
            <a
              href="/date-converter"
              onClick={(e) => handleLinkClick(e, '/date-converter')}
              className="mt-3 flex min-h-[48px] items-center justify-center rounded-xl bg-[#A52D25] px-4 py-2.5 text-base font-semibold text-white hover:bg-[#84251F] transition-colors focus-visible:outline-none"
            >
              {t('navigation.dateConverter')}
            </a>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="mt-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E9DED7] bg-[#FFFFFF] text-[#241D1B] hover:bg-[#F8F3ED] transition-colors focus-visible:outline-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </nav>
      )}
    </header>
  );
};
