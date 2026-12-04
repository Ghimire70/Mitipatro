import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Calendar, Clock, Loader2, MapPin, Sparkles, Sun, Moon } from 'lucide-react';
import { calculateJyotishChart } from '../../lib/jyotish/ephemeris.js';
import { bsToAd, getTodayNepal } from '../../lib/bsConverter.js';
import type {
  BirthDetails,
  JyotishCalculationResult,
} from '../../lib/jyotish/types.js';
import { ALL_LOCATIONS } from '../../lib/jyotish/locations.js';
import { buildInterpreterContext } from '../../lib/jyotish/interpreter-context.js';
import type { JyotishClientChart } from '../../lib/jyotish/client.js';
import { AiReadingPanel } from '../components/jyotish/AiReadingPanel.js';
import { AskJyotishBox } from '../components/jyotish/AskJyotishBox.js';
import { MultiDashaTabs } from '../components/jyotish/MultiDashaTabs.js';
import { PlanetaryPositionsTable } from '../components/jyotish/PlanetaryPositionsTable.js';
import { KundaliModeTabs, type KundaliMode } from '../components/jyotish/KundaliModeTabs.js';
import { KundaliMatchPanel } from '../components/jyotish/KundaliMatchPanel.js';
import { useLocale } from '../../contexts/LocaleContext';
import { formatLocaleNumber } from '../../lib/i18n/format';
import { useJyotishReading } from '../../hooks/useJyotishReading.js';
import type { InterpreterContext } from '../../lib/jyotish/interpreter-context.js';

interface KundaliPageProps {
  onNavigate?: (path: string) => void;
}

const RASHI_NAMES = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

const RASHI_NAMES_NE = [
  'मेष', 'वृष', 'मिथुन', 'कर्कट', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन',
];

function formatAngle(value: number): string {
  return `${value.toFixed(2)}°`;
}

export const KundaliPage: React.FC<KundaliPageProps> = () => {
  const { locale, t } = useLocale();
  const today = useMemo(() => getTodayNepal(), []);
  const [useBs, setUseBs] = useState(locale === 'ne');
  const [adDate, setAdDate] = useState('2000-01-01');
  const [bsYear, setBsYear] = useState(String(today.bs.year));
  const [bsMonth, setBsMonth] = useState(String(today.bs.month).padStart(2, '0'));
  const [bsDay, setBsDay] = useState(String(today.bs.day).padStart(2, '0'));
  const [birthTime, setBirthTime] = useState('06:00');
  const [locationName, setLocationName] = useState('Kathmandu');
  const [chart, setChart] = useState<{
    result: JyotishCalculationResult;
    birthDetails: BirthDetails;
    clientChart: JyotishClientChart;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [mode, setMode] = useState<KundaliMode>('single');

  const changeMode = (nextMode: KundaliMode) => {
    setMode(nextMode);
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (nextMode === 'match') params.set('tab', 'match');
    else params.delete('tab');
    const query = params.toString();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
    );
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    let hasChanges = false;

    if (params.get('tab') === 'match') {
      setMode('match');
      params.delete('tab');
      hasChanges = true;
    }

    const dateSystem = params.get('dateSystem');
    const queryAdDate = params.get('adDate');
    const queryBirthTime = params.get('birthTime');
    const queryBirthPlace = params.get('birthPlace');

    if (dateSystem === 'ad' || dateSystem === 'bs') {
      setUseBs(dateSystem === 'bs');
      params.delete('dateSystem');
      hasChanges = true;
    }
    if (queryAdDate && /^\d{4}-\d{2}-\d{2}$/.test(queryAdDate)) {
      setAdDate(queryAdDate);
      params.delete('adDate');
      hasChanges = true;
    }
    if (queryBirthTime && /^([01]\d|2[0-3]):[0-5]\d$/.test(queryBirthTime)) {
      setBirthTime(queryBirthTime);
      params.delete('birthTime');
      hasChanges = true;
    }
    if (queryBirthPlace) {
      const matchedLocation = ALL_LOCATIONS.find(
        (item) => item.name.toLowerCase() === queryBirthPlace.toLowerCase(),
      );
      if (matchedLocation) {
        setLocationName(matchedLocation.name);
      }
      params.delete('birthPlace');
      hasChanges = true;
    }

    if (hasChanges) {
      const query = params.toString();
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
      );
    }
  }, []);

  const location = useMemo(
    () => ALL_LOCATIONS.find((item) => item.name === locationName) ?? ALL_LOCATIONS[0],
    [locationName],
  );

  const calculateChart = () => {
    setError(null);
    setIsCalculating(true);
    try {
      let birthDateAd: { year: number; month: number; day: number } | null = null;
      let birthDateBs: { year: number; month: number; day: number } | null = null;

      if (useBs) {
        const by = Number(bsYear);
        const bm = Number(bsMonth);
        const bd = Number(bsDay);
        if (!/^\d{4}$/.test(bsYear) || !/^\d{1,2}$/.test(bsMonth) || !/^\d{1,2}$/.test(bsDay)) {
          setError(t('errors.invalidBirthDetails'));
          setIsCalculating(false);
          return;
        }
        if (by < 2000 || by > 2090 || bm < 1 || bm > 12 || bd < 1 || bd > 32) {
          setError(t('errors.invalidBirthDetails'));
          setIsCalculating(false);
          return;
        }
        let ad: { year: number; month: number; day: number };
        try {
          const converted = bsToAd(by, bm, bd);
          ad = { year: converted.year, month: converted.month, day: converted.day };
        } catch {
          setError(t('errors.invalidBirthDetails'));
          setIsCalculating(false);
          return;
        }
        birthDateAd = ad;
        birthDateBs = { year: by, month: bm, day: bd };
      } else {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(adDate);
        if (!match || !/^([01]\d|2[0-3]):[0-5]\d$/.test(birthTime)) {
          setError(t('errors.invalidBirthDetails'));
          setIsCalculating(false);
          return;
        }
        birthDateAd = {
          year: Number(match[1]),
          month: Number(match[2]),
          day: Number(match[3]),
        };
      }

      const birthDetails: BirthDetails = {
        birthDateAd,
        birthDateBs,
        birthTime,
        timeZone: location.timezone,
        location,
      };

      const result = calculateJyotishChart(birthDetails, {
        ayanamshaMode: 'lahiri',
        referenceNow: new Date(),
      });
      setChart({
        result,
        birthDetails,
        clientChart: {
          lagnaRashiIndex: result.houses.lagnaRashiIndex,
          moonRashiIndex: result.planets.find((planet) => planet.graha === 'Moon')?.rashiIndex,
          sunRashiIndex: result.planets.find((planet) => planet.graha === 'Sun')?.rashiIndex,
          ayanamshaDegrees: result.ayanamshaDegrees,
        },
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t('errors.chartCalculationFailed'));
    } finally {
      setIsCalculating(false);
    }
  };

  const context = chart
    ? buildInterpreterContext(chart.result)
    : null;

  const { submitQuestion: submitPlanetaryQuestion, asking: planetaryAsking } = useJyotishReading({
    birthDetails: chart?.birthDetails ?? null,
    chart: chart?.clientChart,
    language: locale,
    locale,
  });

  const handleAskAboutPlanet = (question: string) => {
    void submitPlanetaryQuestion(question);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <section aria-labelledby="kundali-heading" className="border-b border-[#E9DED7] pb-8">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#A52D25]" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A52D25]">
            Lahiri Sidereal Chart
          </p>
        </div>
        <h1
          id="kundali-heading"
          className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#241D1B] sm:text-4xl"
        >
          {mode === 'match' ? t('kundali.match.title') : t('kundali.title')}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#514541]">
          {mode === 'match' ? t('kundali.match.subtitle') : t('kundali.subtitle')}
        </p>
      </section>

      <div className="mt-6">
        <KundaliModeTabs mode={mode} onChange={changeMode} />
      </div>

      {mode === 'single' && (
        <div role="tabpanel" id="kundali-panel-single" aria-labelledby="kundali-tab-single">
      <section className="mt-8 surface-raised">
        <h2 className="font-display text-xl font-semibold text-[#241D1B]">{t('kundali.birthDetails')}</h2>
        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setUseBs(false)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              useBs
                ? 'border-[#E9DED7] bg-[#F8F3ED] text-[#514541]'
                : 'border-[#A52D25]/30 bg-[#FDF2EF]/50 text-[#84251F]'
            }`}
          >
            <Sun className="h-4 w-4 mr-1.5" aria-hidden="true" /> AD
          </button>
          <button
            type="button"
            onClick={() => setUseBs(true)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              useBs
                ? 'border-[#A52D25]/30 bg-[#FDF2EF]/50 text-[#84251F]'
                : 'border-[#E9DED7] bg-[#F8F3ED] text-[#514541]'
            }`}
          >
            <Moon className="h-4 w-4 mr-1.5" aria-hidden="true" /> BS
          </button>
          <span className="text-xs text-[#82756F] ml-auto">
            {useBs ? 'विक्रम संवत्' : 'Gregorian (AD)'}
          </span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {useBs ? (
            <>
              <div>
                <label htmlFor="kundali-bs-year" className="block text-xs font-medium text-[#82756F]">
                  {t('kundali.bsYear')}
                </label>
                <input
                  id="kundali-bs-year"
                  type="text"
                  value={bsYear}
                  onChange={(event) => setBsYear(event.target.value.replace(/\D/g, ''))}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#C23A30]/30 shadow-xs"
                />
              </div>
              <div>
                <label htmlFor="kundali-bs-month" className="block text-xs font-medium text-[#82756F]">
                  {t('kundali.bsMonth')}
                </label>
                <input
                  id="kundali-bs-month"
                  type="text"
                  value={bsMonth}
                  onChange={(event) => setBsMonth(event.target.value.replace(/\D/g, ''))}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#C23A30]/30 shadow-xs"
                />
              </div>
              <div>
                <label htmlFor="kundali-bs-day" className="block text-xs font-medium text-[#82756F]">
                  {t('kundali.bsDay')}
                </label>
                <input
                  id="kundali-bs-day"
                  type="text"
                  value={bsDay}
                  onChange={(event) => setBsDay(event.target.value.replace(/\D/g, ''))}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#C23A30]/30 shadow-xs"
                />
              </div>
            </>
          ) : (
            <div>
              <label htmlFor="kundali-date" className="block text-xs font-medium text-[#82756F]">
                <Calendar className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                {t('kundali.birthDate')} (AD)
              </label>
              <input
                id="kundali-date"
                type="date"
                value={adDate}
                onChange={(event) => setAdDate(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#C23A30]/30 shadow-xs"
              />
            </div>
          )}
          <div>
            <label htmlFor="kundali-time" className="block text-xs font-medium text-[#82756F]">
              <Clock className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {t('kundali.birthTime')}
            </label>
            <input
              id="kundali-time"
              type="time"
              value={birthTime}
              onChange={(event) => setBirthTime(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#C23A30]/30 shadow-xs"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="kundali-location" className="block text-xs font-medium text-[#82756F]">
              <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {t('kundali.birthPlace')}
            </label>
            <select
              id="kundali-location"
              value={locationName}
              onChange={(event) => setLocationName(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#C23A30]/30 shadow-xs"
            >
              {ALL_LOCATIONS.map((item) => (
                <option key={item.name} value={item.name}>{item.name}</option>
              ))}
            </select>
          </div>
        </div>
        {error && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-[#A52D25]/30 bg-[#FDF2EF] px-4 py-3 text-sm text-[#84251F] shadow-xs">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        <button
          type="button"
          onClick={calculateChart}
          disabled={isCalculating}
          className={`mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition-all sm:w-auto ${
            isCalculating
              ? 'border-[#E9DED7] bg-[#F8F3ED] text-[#82756F] disabled:cursor-not-allowed disabled:opacity-60'
              : 'bg-[#A52D25] text-[#F8F3ED] border border-[#A52D25] hover:bg-[#8F221B] active:scale-[0.985] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C23A30]'
          }`}
        >
          {isCalculating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" aria-hidden="true" />
              {t('loadingStates.chart')}
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" aria-hidden="true" />
              {t('kundali.calculate')}
            </>
          )}
        </button>
      </section>

      {chart && context && (
        <div className="mt-8 space-y-8">
          <section className="surface-raised">
            <h2 className="font-display text-xl font-semibold text-[#241D1B]">{t('kundali.chartSummary')}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                <p className="text-xs text-[#82756F]">{t('kundali.lagna')}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#241D1B]">
                  {chart.result.houses.lagnaRashiName} · {(locale === 'ne' ? RASHI_NAMES_NE : RASHI_NAMES)[chart.result.houses.lagnaRashiIndex]}
                </p>
              </div>
              <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                <p className="text-xs text-[#82756F]">{t('kundali.ayanamsha')}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#241D1B]">
                  Lahiri {formatAngle(chart.result.ayanamshaDegrees)}
                </p>
              </div>
              <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                <p className="text-xs text-[#82756F]">{t('kundali.mahadasha')}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#241D1B]">
                  {chart.result.currentMahadasha?.graha ?? t('dasha.unavailable')}
                </p>
              </div>
              <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                <p className="text-xs text-[#82756F]">{t('kundali.antardasha')}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#241D1B]">
                  {chart.result.currentAntardasha?.graha ?? t('dasha.unavailable')}
                </p>
              </div>
            </div>

            <PlanetaryPositionsTable
              planets={chart.result.planets}
              houses={chart.result.houses}
              dignities={context.grahaDignities}
              language={locale}
              onAskQuestion={handleAskAboutPlanet}
            />
          </section>

          <MultiDashaTabs
            chart={chart.result}
            context={context}
            birthDetails={chart.birthDetails}
            clientChart={chart.clientChart}
            language={locale}
          />

          <div className="grid gap-8 lg:grid-cols-2">
            <AiReadingPanel
              birthDetails={chart.birthDetails}
              chart={chart.clientChart}
              language={locale}
              grahaDignities={context.grahaDignities.map((dignity) => ({
                graha: dignity.graha,
                rashiName: dignity.rashiName,
                status: dignity.status,
              }))}
              sadeSatiStatus={context.sadeSati}
            />
            <AskJyotishBox
              birthDetails={chart.birthDetails}
              chart={chart.clientChart}
              language={locale}
            />
          </div>
        </div>
      )}
        </div>
      )}

      {mode === 'match' && <KundaliMatchPanel />}
    </div>
  );
};
