import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Calendar, Clock, Loader2, MapPin, Printer, Sparkles, Sun, Moon } from 'lucide-react';
import { calculateJyotishChart } from '../../lib/jyotish/ephemeris.js';
import { bsToAd, getTodayNepal } from '../../lib/bsConverter.js';
import type {
  BirthDetails,
  BirthPlace,
  JyotishCalculationResult,
} from '../../lib/jyotish/types.js';
import { getTithi, TITHI_NAMES, PAKSHA_NAMES } from '../../lib/astronomy/tithi.js';
import { getYoga, YOGA_NAMES } from '../../lib/astronomy/yoga.js';
import { getKarana, karanaName as getKaranaName } from '../../lib/astronomy/karana.js';
import { getSunriseSunset } from '../../lib/astronomy/sunriseSunset.js';
import { RASHIS_I18N } from '../../lib/i18n/rashis.js';
import { en } from '../../lib/i18n/en.js';
import { ne as neDict } from '../../lib/i18n/ne.js';
import { ALL_LOCATIONS } from '../../lib/jyotish/locations.js';
import { buildInterpreterContext } from '../../lib/jyotish/interpreter-context.js';
import type { JyotishClientChart } from '../../lib/jyotish/client.js';
import { AiReadingPanel } from '../components/jyotish/AiReadingPanel.js';
import { AskJyotishBox } from '../components/jyotish/AskJyotishBox.js';
import { MultiDashaTabs } from '../components/jyotish/MultiDashaTabs.js';
import { PlanetaryPositionsTable } from '../components/jyotish/PlanetaryPositionsTable.js';
import { NorthIndianChart } from '../components/jyotish/NorthIndianChart.js';
import { SouthIndianChart } from '../components/jyotish/SouthIndianChart.js';
import { KundaliModeTabs, type KundaliMode } from '../components/jyotish/KundaliModeTabs.js';
import { KundaliMatchPanel } from '../components/jyotish/KundaliMatchPanel.js';
import { useLocale } from '../../contexts/LocaleContext';
import { formatLocaleNumber } from '../../lib/i18n/format';
import { useJyotishReading } from '../../hooks/useJyotishReading.js';
import type { InterpreterContext } from '../../lib/jyotish/interpreter-context.js';

interface KundaliPageProps {
  onNavigate?: (path: string) => void;
}

const rashiLabel = (index: number, locale: 'en' | 'ne'): string =>
  locale === 'ne' ? (RASHIS_I18N[index]?.nameNe ?? '') : (RASHIS_I18N[index]?.nameEn ?? '');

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
  const [customLat, setCustomLat] = useState('27.7172');
  const [customLon, setCustomLon] = useState('85.3240');
  const [customTz, setCustomTz] = useState('Asia/Kathmandu');
  const [nodeConvention, setNodeConvention] = useState<'mean' | 'true'>('mean');
  const [chartFormat, setChartFormat] = useState<'north' | 'south'>('north');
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
    else params.set('tab', 'single');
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
      hasChanges = false;
    } else if (params.get('tab') === 'single') {
      setMode('single');
      hasChanges = false;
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

  const location = useMemo<BirthPlace>(() => {
    if (locationName === '__custom__') {
      const lat = Number(customLat);
      const lon = Number(customLon);
      return {
        name: locale === 'ne' ? 'कस्टम स्थान' : 'Custom location',
        latitude: Number.isFinite(lat) ? lat : 27.7172,
        longitude: Number.isFinite(lon) ? lon : 85.3240,
        timezone: customTz || 'Asia/Kathmandu',
        verified: false,
        coordinateNote: 'User-provided custom coordinates.',
      };
    }
    return (ALL_LOCATIONS.find((item) => item.name === locationName) ?? ALL_LOCATIONS[0]) as BirthPlace;
  }, [locationName, customLat, customLon, customTz, locale]);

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

      if (locationName === '__custom__') {
        const lat = Number(customLat);
        const lon = Number(customLon);
        if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180 || !customTz.trim()) {
          setError(t('errors.invalidBirthDetails'));
          setIsCalculating(false);
          return;
        }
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
        nodeConvention,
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
    ? buildInterpreterContext(chart.result, new Date())
    : null;

  const birthPanchanga = useMemo(() => {
    if (!chart) return null;
    try {
      const instant = chart.result.birthInstantUtc;
      const tithi = getTithi('lahiri', instant);
      const yoga = getYoga('lahiri', instant);
      const karana = getKarana('lahiri', instant);
      const sunriseSunset = getSunriseSunset(new Date(Date.UTC(chart.birthDetails.birthDateAd!.year, chart.birthDetails.birthDateAd!.month - 1, chart.birthDetails.birthDateAd!.day)));
      const moon = chart.result.planets.find((p) => p.graha === 'Moon');
      const dict = locale === 'ne' ? neDict : en;
      const nakshatraLabel = moon ? (dict.calendar.nakshatra.names[locale][moon.nakshatraIndex] ?? moon.nakshatraName) : null;
      return { tithi, yoga, karana, sunriseSunset, moonNakshatra: nakshatraLabel, moonPada: moon?.pada ?? null };
    } catch {
      return null;
    }
  }, [chart, locale]);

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
    <div className="mx-auto min-w-0 max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <section aria-labelledby="kundali-heading" className="border-b border-[#E9DED7] pb-8">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#A52D25]" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A52D25]">
            {t('kundali.ayanamsha')}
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
                : 'border-[#A52D25]/30 bg-[#F8F3ED] text-[#A52D25]'
            }`}
          >
            <Sun className="h-4 w-4 mr-1.5" aria-hidden="true" /> {t('kundali.match.dateSystem.ad')}
          </button>
          <button
            type="button"
            onClick={() => setUseBs(true)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              useBs
                ? 'border-[#A52D25]/30 bg-[#F8F3ED] text-[#A52D25]'
                : 'border-[#E9DED7] bg-[#F8F3ED] text-[#514541]'
            }`}
          >
            <Moon className="h-4 w-4 mr-1.5" aria-hidden="true" /> {t('kundali.match.dateSystem.bs')}
          </button>
          <span className="text-xs text-[#514541] ml-auto">
            {t(useBs ? 'kundali.match.dateSystem.bs' : 'kundali.match.dateSystem.ad')}
          </span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {useBs ? (
            <>
              <div>
                <label htmlFor="kundali-bs-year" className="block text-xs font-medium text-[#514541]">
                  {t('kundali.bsYear')}
                </label>
                <input
                  id="kundali-bs-year"
                  type="text"
                  value={bsYear}
                  onChange={(event) => setBsYear(event.target.value.replace(/\D/g, ''))}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30 shadow-xs"
                />
              </div>
              <div>
                <label htmlFor="kundali-bs-month" className="block text-xs font-medium text-[#514541]">
                  {t('kundali.bsMonth')}
                </label>
                <input
                  id="kundali-bs-month"
                  type="text"
                  value={bsMonth}
                  onChange={(event) => setBsMonth(event.target.value.replace(/\D/g, ''))}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30 shadow-xs"
                />
              </div>
              <div>
                <label htmlFor="kundali-bs-day" className="block text-xs font-medium text-[#514541]">
                  {t('kundali.bsDay')}
                </label>
                <input
                  id="kundali-bs-day"
                  type="text"
                  value={bsDay}
                  onChange={(event) => setBsDay(event.target.value.replace(/\D/g, ''))}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30 shadow-xs"
                />
              </div>
            </>
          ) : (
            <div>
              <label htmlFor="kundali-date" className="block text-xs font-medium text-[#514541]">
                <Calendar className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                {t('kundali.birthDate')} ({t('kundali.match.dateSystem.ad')})
              </label>
              <input
                id="kundali-date"
                type="date"
                value={adDate}
                onChange={(event) => setAdDate(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30 shadow-xs"
              />
            </div>
          )}
          <div>
            <label htmlFor="kundali-time" className="block text-xs font-medium text-[#514541]">
              <Clock className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {t('kundali.birthTime')}
            </label>
            <input
              id="kundali-time"
              type="time"
              value={birthTime}
              onChange={(event) => setBirthTime(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30 shadow-xs"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="kundali-location" className="block text-xs font-medium text-[#514541]">
              <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {t('kundali.birthPlace')}
            </label>
            <select
              id="kundali-location"
              value={locationName}
              onChange={(event) => setLocationName(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 text-sm text-[#241D1B] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30 shadow-xs"
            >
              {ALL_LOCATIONS.map((item) => (
                <option key={item.name} value={item.name}>{item.name}</option>
              ))}
              <option value="__custom__">{locale === 'ne' ? 'कस्टम अक्षांश/देशान्तर...' : 'Custom latitude/longitude...'}</option>
            </select>
            {locationName === '__custom__' && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="kundali-lat" className="block text-xs font-medium text-[#82756F]">{locale === 'ne' ? 'अक्षांश' : 'Latitude'}</label>
                  <input id="kundali-lat" type="text" inputMode="decimal" value={customLat} onChange={(e) => setCustomLat(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-white px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="kundali-lon" className="block text-xs font-medium text-[#82756F]">{locale === 'ne' ? 'देशान्तर' : 'Longitude'}</label>
                  <input id="kundali-lon" type="text" inputMode="decimal" value={customLon} onChange={(e) => setCustomLon(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-white px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="kundali-tz" className="block text-xs font-medium text-[#82756F]">{locale === 'ne' ? 'समय क्षेत्र' : 'Timezone (IANA)'}</label>
                  <input id="kundali-tz" type="text" value={customTz} onChange={(e) => setCustomTz(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-white px-3 text-sm" placeholder="Asia/Kathmandu" />
                </div>
              </div>
            )}
            {locationName === '__custom__' ? (
              <p className="mt-2 text-xs text-[#82756F]">{locale === 'ne' ? 'कस्टम निर्देशांक प्रयोगकर्ताले दिएका हुन्; गणना अघि सत्यापन गर्नुहोस्।' : 'Custom coordinates are user-provided; verify before relying on chart results.'}</p>
            ) : !((location as BirthPlace).verified ?? false) ? (
              <p className="mt-2 text-xs text-[#82756F]">{locale === 'ne' ? 'चयनित स्थानको निर्देशांक अनुमानित/अप्रमाणित हुन सक्छ।' : 'Selected location coordinates may be approximate/unverified.'}</p>
            ) : null}
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kundali-node-convention" className="block text-sm font-medium text-[#241D1B]">{locale === 'ne' ? 'राहु/केतु गणना' : 'Rahu/Ketu node'}</label>
            <select id="kundali-node-convention" value={nodeConvention} onChange={(e) => setNodeConvention(e.target.value as 'mean' | 'true')} className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-white px-3 text-sm text-[#241D1B]">
              <option value="mean">{locale === 'ne' ? 'Mean Node (परम्परागत/सामान्य)' : 'Mean node (default)'}</option>
              <option value="true">{locale === 'ne' ? 'True Node (Osculating)' : 'True node (osculating)'}</option>
            </select>
            <p className="mt-1 text-xs text-[#82756F]">{locale === 'ne' ? 'Mean node धेरै परम्परागत नेपाली पञ्चाङ्गमा प्रयोग हुन्छ; True node गणितीय osculating node हो।' : 'Mean node is common in traditional panchang workflows; true node is the osculating astronomical node. Differences can be ~1-2°.'}</p>
          </div>
          <div>
            <label htmlFor="kundali-chart-format" className="block text-sm font-medium text-[#241D1B]">{locale === 'ne' ? 'चार्ट ढाँचा' : 'Chart format'}</label>
            <select id="kundali-chart-format" value={chartFormat} onChange={(e) => setChartFormat(e.target.value as 'north' | 'south')} className="mt-1.5 h-11 w-full rounded-lg border border-[#E9DED7] bg-white px-3 text-sm text-[#241D1B]">
              <option value="north">{locale === 'ne' ? 'उत्तर भारतीय' : 'North Indian'}</option>
              <option value="south">{locale === 'ne' ? 'दक्षिण भारतीय' : 'South Indian'}</option>
            </select>
          </div>
        </div>
        {error && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-[#A52D25]/30 bg-[#F8F3ED] px-4 py-3 text-sm text-[#241D1B] shadow-xs">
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
              ? 'border-[#E9DED7] bg-[#F8F3ED] text-[#514541] disabled:cursor-not-allowed disabled:opacity-60'
              : 'bg-[#A52D25] text-[#F8F3ED] border border-[#A52D25] hover:bg-[#8F221B] active:scale-[0.985] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F221B]'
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
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-xl font-semibold text-[#241D1B]">{t('kundali.chartSummary')}</h2>
              <button type="button" onClick={() => window.print()} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E9DED7] bg-white px-4 py-2 text-sm font-semibold text-[#514541] hover:border-[#A52D25] print:hidden">
                <Printer className="h-4 w-4" aria-hidden="true" />
                {locale === 'ne' ? 'प्रिन्ट / PDF' : 'Print / PDF'}
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                <p className="text-xs text-[#514541]">{t('kundali.lagna')}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#241D1B]">
                  {rashiLabel(chart.result.houses.lagnaRashiIndex, locale)}
                </p>
              </div>
              <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                <p className="text-xs text-[#514541]">{t('kundali.ayanamsha')}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#241D1B]">
                  Lahiri {formatAngle(chart.result.ayanamshaDegrees)}
                </p>
              </div>
              <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                <p className="text-xs text-[#514541]">{t('kundali.mahadasha')}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#241D1B]">
                  {chart.result.currentMahadasha?.graha ?? t('dasha.unavailable')}
                </p>
              </div>
              <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                <p className="text-xs text-[#514541]">{t('kundali.antardasha')}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#241D1B]">
                  {chart.result.currentAntardasha?.graha ?? t('dasha.unavailable')}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-[#E9DED7] bg-[#FFFCF8] p-4 text-sm text-[#514541]">
              <p className="font-semibold text-[#241D1B]">{locale === 'ne' ? 'साडे साती (गोचर आधारित)' : 'Sade Sati (transit-based)'}</p>
              <p className="mt-1">
                {context.sadeSati.isActive
                  ? `${locale === 'ne' ? 'चरण' : 'Phase'}: ${context.sadeSati.phase} · ${locale === 'ne' ? 'शनि' : 'Saturn'}: ${context.sadeSati.currentSaturnRashiName} · ${context.sadeSati.phaseStartBs ?? context.sadeSati.phaseStartAd ?? '?'} – ${context.sadeSati.phaseEndBs ?? context.sadeSati.phaseEndAd ?? '?'} BS`
                  : (locale === 'ne' ? 'हाल सक्रिय छैन।' : 'Not currently active.')}
              </p>
              <p className="mt-1 text-xs text-[#82756F]">{locale === 'ne' ? 'विधि: जन्म चन्द्र राशिबाट १२/१/२ भावमा गोचर शनि (Lahiri साइडरियल)। सीमा मिति सङ्क्रमण गणनाबाट निकालिएको हो।' : 'Method: Saturn transit in 12th/1st/2nd from natal Moon (Lahiri sidereal). Phase boundaries from computed sign transitions; verify near boundaries.'}</p>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-[#241D1B]">{locale === 'ne' ? 'चार्ट ढाँचा' : 'Chart format'}</p>
                  <div className="inline-flex rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-1 text-xs">
                    <button type="button" onClick={() => setChartFormat('north')} className={`rounded-md px-3 py-1.5 ${chartFormat==='north'?'bg-white text-[#241D1B] shadow-xs':'text-[#514541]'}`}>{locale === 'ne' ? 'उत्तर' : 'North'}</button>
                    <button type="button" onClick={() => setChartFormat('south')} className={`rounded-md px-3 py-1.5 ${chartFormat==='south'?'bg-white text-[#241D1B] shadow-xs':'text-[#514541]'}`}>{locale === 'ne' ? 'दक्षिण' : 'South'}</button>
                  </div>
                </div>
                {chartFormat === 'north'
                  ? <NorthIndianChart planets={chart.result.planets} houses={chart.result.houses} />
                  : <SouthIndianChart planets={chart.result.planets} houses={chart.result.houses} />}
              </div>
              <div className="surface-raised p-4 sm:p-5">
                <h3 className="font-display text-lg font-semibold text-[#241D1B]">{locale === 'ne' ? 'जन्म विवरण सारांश' : 'Birth Details Summary'}</h3>
                <dl className="mt-3 space-y-2 text-sm text-[#514541]">
                  <div className="flex justify-between gap-3"><dt className="text-[#82756F]">{locale === 'ne' ? 'मिति (AD)' : 'Date (AD)'}</dt><dd>{chart.birthDetails.birthDateAd ? `${chart.birthDetails.birthDateAd.year}-${String(chart.birthDetails.birthDateAd.month).padStart(2,'0')}-${String(chart.birthDetails.birthDateAd.day).padStart(2,'0')}` : '—'}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#82756F]">{locale === 'ne' ? 'मिति (BS)' : 'Date (BS)'}</dt><dd>{chart.birthDetails.birthDateBs ? `${chart.birthDetails.birthDateBs.year}-${String(chart.birthDetails.birthDateBs.month).padStart(2,'0')}-${String(chart.birthDetails.birthDateBs.day).padStart(2,'0')}` : '—'}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#82756F]">{locale === 'ne' ? 'समय' : 'Time'}</dt><dd>{chart.birthDetails.birthTime} ({chart.birthDetails.timeZone})</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#82756F]">{locale === 'ne' ? 'स्थान' : 'Place'}</dt><dd className="text-right">{chart.birthDetails.location.name}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#82756F]">{locale === 'ne' ? 'अक्षांश/देशान्तर' : 'Lat/Lon'}</dt><dd>{chart.birthDetails.location.latitude.toFixed(4)}, {chart.birthDetails.location.longitude.toFixed(4)}</dd></div>
                </dl>
                <p className="mt-3 text-xs text-[#82756F]">{locale === 'ne' ? 'कुण्डली गणना Lahiri sidereal र whole-sign house प्रणालीमा आधारित छ।' : 'Calculations use Lahiri sidereal ayanamsha and whole-sign houses.'}</p>
              </div>
            </div>

            <PlanetaryPositionsTable
              planets={chart.result.planets}
              houses={chart.result.houses}
              dignities={context.grahaDignities}
              language={locale}
              onAskQuestion={handleAskAboutPlanet}
            />

            {birthPanchanga && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                  <p className="text-xs text-[#82756F]">{locale === 'ne' ? 'जन्म तिथि' : 'Birth Tithi'}</p>
                  <p className="mt-1 font-semibold text-[#241D1B]">{TITHI_NAMES[birthPanchanga.tithi.tithiIndex] ?? `#${birthPanchanga.tithi.tithiIndex + 1}`} ({PAKSHA_NAMES[birthPanchanga.tithi.paksha]})</p>
                  <p className="text-xs text-[#514541]">{locale === 'ne' ? 'तिथि नं.' : 'Tithi no.'} {birthPanchanga.tithi.tithiNumber}</p>
                </div>
                <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                  <p className="text-xs text-[#82756F]">{locale === 'ne' ? 'जन्म नक्षत्र' : 'Birth Nakshatra'}</p>
                  <p className="mt-1 font-semibold text-[#241D1B]">{birthPanchanga.moonNakshatra ?? '—'}</p>
                  <p className="text-xs text-[#514541]">{locale === 'ne' ? 'पद' : 'Pada'} {birthPanchanga.moonPada ?? '—'}</p>
                </div>
                <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                  <p className="text-xs text-[#82756F]">{locale === 'ne' ? 'योग / करण' : 'Yoga / Karana'}</p>
                  <p className="mt-1 font-semibold text-[#241D1B]">{YOGA_NAMES[birthPanchanga.yoga.yogaIndex] ?? '—'}</p>
                  <p className="text-xs text-[#514541]">{getKaranaName(birthPanchanga.karana.karanaIndex)}</p>
                </div>
                <div className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs">
                  <p className="text-xs text-[#82756F]">{locale === 'ne' ? 'सूर्योदय / सूर्यास्त (NPT)' : 'Sunrise / Sunset (NPT)'}</p>
                  <p className="mt-1 font-semibold text-[#241D1B]">{birthPanchanga.sunriseSunset.sunrise.kathmanduDisplay ?? '—'}</p>
                  <p className="text-xs text-[#514541]">{birthPanchanga.sunriseSunset.sunset.kathmanduDisplay ?? '—'}</p>
                </div>
              </div>
            )}

            <div className="mt-6">
              <h3 className="font-display text-lg font-semibold text-[#241D1B]">{locale === 'ne' ? 'नवांश (D9) स्थान' : 'Navamsa (D9) Placements'}</h3>
              <p className="mt-1 text-xs text-[#514541]">{locale === 'ne' ? 'गणना गरिएको नवांश राशि स्थान (लग्न र ९ ग्रह)।' : 'Calculated Navamsa sign placements (Lagna and 9 grahas).'}</p>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E9DED7] text-xs uppercase tracking-wide text-[#82756F]">
                    <tr><th className="py-2 pr-4">{locale === 'ne' ? 'ग्रह' : 'Graha'}</th><th className="py-2 pr-4">{locale === 'ne' ? 'D9 राशि' : 'D9 Rashi'}</th><th className="py-2">{locale === 'ne' ? 'D9 अंश' : 'D9 Deg'}</th></tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9DED7]/60">
                    {[chart.result.lagnaNavamsa, ...chart.result.navamsa].map((p) => {
                      const name = locale === 'ne' ? (RASHIS_I18N[p.d9RashiIndex]?.nameNe ?? p.d9RashiName) : (RASHIS_I18N[p.d9RashiIndex]?.nameEn ?? p.d9RashiName);
                      return (
                        <tr key={`${p.graha}-${p.d9RashiIndex}`}>
                          <td className="py-2 pr-4 font-medium text-[#241D1B]">{p.graha}</td>
                          <td className="py-2 pr-4 text-[#514541]">{name}</td>
                          <td className="py-2 font-mono text-[#514541]">{p.d9LongitudeDegrees.toFixed(2)}°</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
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
