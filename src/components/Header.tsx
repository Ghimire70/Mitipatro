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
    { label: locale === 'ne' ? 'ब्लग' : 'Blog', path: '/blog' },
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
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark + BS-year badge */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="flex min-w-0 items-center gap-2.5 group focus-visible:outline-none"
        >
          <span className="font-display text-2xl font-bold tracking-tight text-[#241D1B] transition-colors group-hover:text-[#A52D25] sm:text-[1.65rem] whitespace-nowrap shrink-0">
            MitiPatro
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#A52D25]/25 bg-[#FDF2EF]/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#84251F] backdrop-blur-sm shadow-xs">
            <span className="font-devanagari text-xs leading-none">२०८३</span>
            <span className="h-0.5 w-0.5 rounded-full bg-[#A52D25]"></span>
          </span>
        </a>

        {/* Zone 2: Nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 text-sm font-medium text-[#514541] lg:gap-2"
        >
          {navLinks.map((item) => {
            const isActive =
              currentPath === item.path ||
              (item.path.startsWith('/calendar/') && currentPath.startsWith('/calendar/')) ||
              (item.path.startsWith('/holidays/') && currentPath.startsWith('/holidays/')) ||
              (item.path === '/rashifal' && currentPath.startsWith('/rashifal')) ||
              (item.path === '/kundali' && currentPath.startsWith('/kundali')) ||
              (item.path === '/panchang' && currentPath.startsWith('/panchang')) ||
              (item.path === '/blog' && currentPath.startsWith('/blog'));
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] rounded-lg px-3 py-2 transition-all duration-150 focus-visible:outline-none whitespace-nowrap ${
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
        <div className="flex min-w-0 items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === 'en' ? 'Switch to Nepali' : 'Switch to English'}
            className="button-secondary inline-flex min-h-[44px] items-center justify-center rounded-lg px-3 py-2 text-xs font-semibold focus-visible:outline-none whitespace-nowrap"
          >
            {locale === 'en' ? 'EN | नेपाली' : 'नेपाली | EN'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={t('navigation.menu')}
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-navigation"
            className="button-secondary md:hidden inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
            <span>{t('navigation.menu')}</span>
          </button>
          <a
            href="/date-converter"
            onClick={(e) => handleLinkClick(e, '/date-converter')}
            className="button-primary hidden sm:inline-flex min-h-[46px] items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C23A30]"
          >
            {t('navigation.dateConverter')}
          </a>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-primary-navigation"
          aria-label="Mobile navigation"
          className="border-t border-white/60 bg-[#FFFFFF]/95 px-4 py-4 shadow-glass backdrop-blur-[28px] md:hidden"
        >
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => {
              const isActive =
                currentPath === item.path ||
                (item.path.startsWith('/calendar/') && currentPath.startsWith('/calendar/')) ||
                (item.path.startsWith('/holidays/') && currentPath.startsWith('/holidays/')) ||
                (item.path === '/rashifal' && currentPath.startsWith('/rashifal')) ||
                (item.path === '/kundali' && currentPath.startsWith('/kundali')) ||
                (item.path === '/panchang' && currentPath.startsWith('/panchang')) ||
                (item.path === '/blog' && currentPath.startsWith('/blog'));
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[48px] items-center rounded-xl px-4 py-2.5 text-base font-medium transition-colors focus-visible:outline-none ${
                    isActive
                      ? 'bg-[#F8E4E0]/60 text-[#A52D25]'
                      : 'text-[#241D1B] hover:bg-[#F8F3ED] hover:text-[#A52D25]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="/date-converter"
              onClick={(e) => handleLinkClick(e, '/date-converter')}
              className="mt-3 flex min-h-[48px] items-center justify-center rounded-xl bg-[#A52D25] px-4 py-2.5 text-base font-semibold text-[#F8F3ED] transition-colors hover:bg-[#8F221B] focus-visible:outline-none"
            >
              {t('navigation.dateConverter')}
            </a>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="button-secondary mt-4 inline-flex h-11 w-11 items-center justify-center rounded-xl focus-visible:outline-none"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </nav>
      )}
    </header>
  );
};
