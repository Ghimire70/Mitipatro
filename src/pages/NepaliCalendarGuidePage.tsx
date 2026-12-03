import React from 'react';
import { ArrowRight, CalendarDays, Printer, Sparkles } from 'lucide-react';
import { BS_MONTHS } from '../../lib/bsData';
import type { FaqItem } from '../../lib/seo';
import { FaqSection } from '../components/FaqSection';
import { useLocale } from '../../contexts/LocaleContext';

interface NepaliCalendarGuidePageProps {
  faqs: FaqItem[];
  onNavigate: (path: string) => void;
}

const GREGORIAN_SPAN_BY_MONTH: Record<number, string> = {
  1: 'April – May',
  2: 'May – June',
  3: 'June – July',
  4: 'July – August',
  5: 'August – September',
  6: 'September – October',
  7: 'October – November',
  8: 'November – December',
  9: 'December – January',
  10: 'January – February',
  11: 'February – March',
  12: 'March – April',
};

const TOOL_CARDS = [
  {
    path: '/date-converter',
    icon: CalendarDays,
    title: 'BS to AD Converter',
    description: 'Convert Bikram Sambat dates to Gregorian dates and back within the verified 2000–2090 BS range.',
  },
  {
    path: '/calendar/2083',
    icon: CalendarDays,
    title: 'Nepali Calendar 2083 BS',
    description: 'Open the full monthly calendar grid for Bikram Sambat 2083 BS with Gregorian equivalents.',
  },
  {
    path: '/festivals/2083',
    icon: Sparkles,
    title: 'Nepali Festivals 2083 BS',
    description: 'Browse festivals and observances scheduled for Bikram Sambat 2083 BS.',
  },
  {
    path: '/print-nepali-calendar',
    icon: Printer,
    title: 'Print Nepali Calendar',
    description: 'Download a printable monthly Nepali Patro calendar with BS dates, AD equivalents, and holidays.',
  },
];

export const NepaliCalendarGuidePage: React.FC<NepaliCalendarGuidePageProps> = ({
  faqs,
  onNavigate,
}) => {
  const { locale } = useLocale();
  const ne = locale === 'ne';
  const neFaqs: FaqItem[] = [
    { question: 'नेपाली पात्रो के हो?', answer: 'नेपाली पात्रो, जसलाई बिक्रम संवत् (BS) वा नेपाल बिक्रम संवत् भनिन्छ, नेपालको नागरिक पात्रो हो। यो सौर पात्रो हो जसको नयाँ वर्ष मध्य-अप्रिलमा १ बैशाखबाट सुरु हुन्छ र ग्रेगोरियन पात्रोभन्दा लगभग ५६ देखि ५७ वर्ष अगाडि हुन्छ।' },
    { question: 'बिक्रम संवत् के हो?', answer: 'बिक्रम संवत् (BS), जसलाई विक्रम सम्वत् पनि भनिन्छ, नेपालमा प्रयोग हुने हिन्दू सौर पात्रो संवत् हो। BS को पूरा रूप बिक्रम संवत् हो।' },
    { question: 'नेपाली पात्रोमा कति महिना हुन्छन्?', answer: 'नेपाली पात्रोमा बाह्र महिना हुन्छन् — बैशाखदेखि चैतसम्म।' },
    { question: 'नेपाली महिनामा दिन संख्या किन फरक हुन्छ?', answer: 'बिक्रम संवत् सौर पात्रो भएकाले सूर्यको संक्रमणका आधारमा महिनाको लम्बाइ लगभग २९ देखि ३२ दिनसम्म फरक हुन्छ। सामान्य वर्षमा ३६५ दिन र अधिवर्षमा ३६६ दिन हुन्छन्।' },
    { question: 'नेपाली नयाँ वर्ष कहिले सुरु हुन्छ?', answer: 'नेपाली नयाँ वर्ष १ बैशाखबाट सुरु हुन्छ, जुन ग्रेगोरियन पात्रोमा प्रायः १३ वा १४ अप्रिलमा पर्छ। उदाहरणका लागि, १ बैशाख २०८३ BS = १४ अप्रिल २०२६ AD।' },
    { question: 'BS देखि AD वा AD देखि BS कसरी रूपान्तरण गर्ने?', answer: 'MitiPatro को BS देखि AD कन्भर्टर प्रयोग गर्नुहोस्, जसको आधार १ बैशाख २००० BS = १४ अप्रिल १९४३ AD हो र यसले २०००–२०९० BS समर्थन गर्छ। उदाहरणका लागि, १४ अप्रिल २०२६ AD = १ बैशाख २०८३ BS।' },
    { question: 'नेपाली पात्रो सौर हो वा चन्द्र?', answer: 'नेपालको नागरिक पात्रो सौर हो, तर परम्परागत धार्मिक अवसरहरू प्रायः तिथि र नक्षत्र जस्ता चन्द्र स्थितिमा आधारित हुन्छन्।' },
    { question: 'नेपाली पात्रो र पञ्चाङ्गमा के फरक छ?', answer: 'पात्रो परम्परागत छापिएको नेपाली पञ्जिका हो, जबकि पञ्चाङ्ग तिथि, नक्षत्र, योग, करण आदि दैनिक विवरण दिने पञ्जिका हो।' },
    { question: 'तिथि के हो?', answer: 'तिथि चन्द्र दिनको एक तीसौं भाग हो, जुन व्रत, पर्व तथा शुभ/निषेध समय निर्धारणमा प्रयोग हुन्छ। यसलाई शुक्ल पक्ष र कृष्ण पक्षमा विभाजित गरिन्छ।' },
  ];
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-[#514541]">
        <a
          href="/"
          onClick={(e) => handleLink(e, '/')}
          className="hover:text-[#A52D25] hover:underline"
        >
          Home
        </a>
        <span className="mx-2">/</span>
        <span className="text-[#241D1B]">{ne ? 'नेपाली पात्रो मार्गदर्शन' : 'Nepali Calendar Guide'}</span>
      </nav>

      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-[#241D1B] sm:text-4xl">
        {ne ? 'नेपाली पात्रो (बिक्रम संवत्) को पूर्ण मार्गदर्शन' : 'Complete Guide to the Nepali Calendar (Bikram Sambat)'}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#514541]">
        What the Bikram Sambat is, how its twelve months work, how it compares with the Gregorian
        calendar, and how Nepali festivals and rituals are calculated.
      </p>

      {/* Intro */}
      <section aria-labelledby="guide-intro" className="mt-8">
        <div className="rounded-xl border border-[#E9DED7] bg-[#FFFFFF] p-6 shadow-xs sm:p-8">
          <h2 id="guide-intro" className="font-display text-2xl font-semibold text-[#241D1B]">
            What Is the Nepali Calendar?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#514541]">
            The Nepali calendar is the civil calendar that structures timekeeping in Nepal and is
            best known outside the country by its Bikram Sambat designation. Also called the Vikram
            Samvat in Sanskrit, the Bikram Sambat is a solar calendar whose new year begins in
            mid-April and which runs roughly 56 to 57 years ahead of the Gregorian calendar. It forms
            the basis of the Nepali date, the printed Patro, and the daily Panchang used for cultural
            and religious observances.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#514541]">
            This guide explains how the calendar is built, how its months and leap years work, how
            Bikram Sambat dates relate to Gregorian dates, and how festivals are fixed. Where a
            question touches astronomy or astrology, the distinction between the civil calendar and
            traditional observances is kept clear.
          </p>
        </div>
      </section>

      {/* Quick facts */}
      <section aria-labelledby="guide-quick-facts" className="mt-8">
        <div className="rounded-xl border border-[#E9DED7] bg-[#FFFFFF] p-6 shadow-xs sm:p-8">
          <h2 id="guide-quick-facts" className="font-display text-xl font-semibold text-[#241D1B]">
            Quick Facts
          </h2>
          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#514541]">
                Calendar name
              </dt>
              <dd className="mt-1 text-base font-semibold text-[#241D1B]">
                Bikram Sambat (BS) / Nepal Bikram Sambat
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#514541]">
                New year
              </dt>
              <dd className="mt-1 text-base font-semibold text-[#241D1B]">1 Baisakh (mid-April)</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#514541]">
                Days per year
              </dt>
              <dd className="mt-1 text-base font-semibold text-[#241D1B]">365 days (common year), 366 days (leap year)</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#514541]">
                Offset from Gregorian
              </dt>
              <dd className="mt-1 text-base font-semibold text-[#241D1B]">About 56 to 57 years ahead</dd>
            </div>
          </dl>
        </div>
      </section>
      {/* H2: What Is the Bikram Sambat */}
      <section aria-labelledby="guide-what-is-bikram-sambat" className="mt-12">
        <h2 id="guide-what-is-bikram-sambat" className="font-display text-2xl font-semibold text-[#241D1B]">
          What Is the Bikram Sambat?
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            The abbreviation <strong>BS</strong> stands for <strong>Bikram Sambat</strong>. The word
            combines <em>Bikram</em>, meaning &ldquo;strong&rdquo;, and <em>Sambat</em>, a Sanskrit term
            for a regulator or calendar. The same system is known as <strong>Vikram Samvat</strong>.
          </p>
          <p className="mt-4">
            The calendar is traditionally associated with Emperor Vikramaditya, a legendary king of
            ancient India. According to tradition, the era began in <strong>57 BCE</strong> to mark
            his victory over the Saka invaders, and the first day of the era was the first day of the
            month of Baisakh. The association between the name and the king remains part of popular
            tradition, and historians generally treat the attribution as traditional rather than
            conclusively documented.
          </p>
          <p className="mt-4">
            The Bikram Sambat year in use in Nepal today begins with <strong>Baisakh 1</strong>, which
            falls around <strong>13 or 14 April</strong> in the Gregorian calendar, and runs through{" "}
            <strong>Chaitra 30</strong>.
          </p>
        </div>
      </section>

      {/* H2: History and Origin of Bikram Sambat */}
      <section aria-labelledby="guide-history" className="mt-12">
        <h2 id="guide-history" className="font-display text-2xl font-semibold text-[#241D1B]">
          History and Origin of Bikram Sambat
        </h2>

        <h3 className="mt-6 font-display text-xl font-semibold text-[#241D1B]">
          The Vikramaditya tradition
        </h3>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            The most widely repeated account says that Emperor Vikramaditya of Ujjain established the
            Vikram era in <strong>57 BCE</strong> to commemorate his victory over the Saka invaders.
            The era began on the first day of <strong>Baisakh</strong> — <em>Baisakh Shukla
            Pratipada</em> — which is still observed as the Nepali New Year.
          </p>
          <p className="mt-4">
            Because the Vikram era started before the Gregorian era (which began in 1 CE), the two
            calendars are separated by roughly <strong>56 to 57 years</strong>. The Bikram Sambat is
            therefore often described as running about 56 years and 8 months ahead of the Gregorian
            calendar.
          </p>
        </div>

        <h3 className="mt-8 font-display text-xl font-semibold text-[#241D1B]">
          From era to official Nepali calendar
        </h3>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            Historically, the calendar developed within the broader tradition of Hindu timekeeping and
            was used across the Indian subcontinent. In Nepal, the period during the Rana regime saw the{" "}
            <strong>Saka Sambat</strong> used for official purposes at times, while the{" "}
            <strong>Bikram Sambat</strong> continued in cultural and religious use. The Bikram
            Sambat became the official calendar of Nepal and has remained in use for government,
            legal, and civic purposes since the mid-twentieth century.
          </p>
        </div>
      </section>

      {/* H2: How the Nepali Calendar Works */}
      <section aria-labelledby="guide-how-it-works" className="mt-12">
        <h2 id="guide-how-it-works" className="font-display text-2xl font-semibold text-[#241D1B]">
          How the Nepali Calendar Works
        </h2>
        <h3 className="mt-6 font-display text-xl font-semibold text-[#241D1B]">
          The solar method
        </h3>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            The Bikram Sambat is structured as a <strong>solar calendar</strong> made of twelve
            months. The year begins with the sun&rsquo;s arrival in the sign of Aries, which corresponds
            to the month of <strong>Baisakh</strong>. Each month is associated with a period of the
            solar cycle and is intended to stay aligned with the seasons.
          </p>
          <p className="mt-4">
            The result is a calendar of roughly 365 days, with a leap year of 366 days added when the
            solar year requires it. This is why the Nepali calendar is described as solar even though
            religious observances often depend on the lunar <em>tithi</em>.
          </p>
        </div>
      </section>

      {/* H2: Solar Calendar Explained */}
      <section aria-labelledby="guide-solar" className="mt-12">
        <h2 id="guide-solar" className="font-display text-2xl font-semibold text-[#241D1B]">
          Solar Calendar Explained
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            Astronomically, the Bikram Sambat is based on the <strong>sidereal solar year</strong>,
            the time the Sun takes to return to the same position relative to the fixed stars — about{" "}
            <strong>365.25 days</strong>. Because the Sun&rsquo;s path is not uniform across the year,
            the length of each month changes from year to year.
          </p>
          <p className="mt-4">
            The sun&rsquo;s transit into each successive zodiac sign, known as <strong>Sankranti</strong>,
            marks the start of a new month. Months therefore range from about <strong>29 to 32 days</strong>,
            instead of the fixed lengths used in the Gregorian calendar. The pattern is recalculated for
            each year rather than following a fixed leap-day rule.
          </p>
        </div>
      </section>

      {/* H2: All 12 Nepali Months */}
      <section aria-labelledby="guide-months" className="mt-12">
        <h2 id="guide-months" className="font-display text-2xl font-semibold text-[#241D1B]">
          All 12 Nepali Months
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          The Bikram Sambat year is divided into twelve months, beginning with Baisakh and ending with
          Chaitra. The table below lists the month number, English month name, Nepali (Devanagari) name,
          the approximate Gregorian span, and the typical number of days.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#E9DED7] bg-[#FFFFFF] shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F3ED] text-[#241D1B]">
              <tr>
                <th className="px-4 py-3 font-semibold">Month</th>
                <th className="px-4 py-3 font-semibold">English</th>
                <th className="px-4 py-3 font-semibold">Nepali (Devanagari)</th>
                <th className="px-4 py-3 font-semibold">Approx. Gregorian span</th>
                <th className="px-4 py-3 font-semibold">Days</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9DED7] text-[#514541]">
              {BS_MONTHS.map((m) => (
                <tr key={m.index}>
                  <td className="px-4 py-3 font-semibold text-[#241D1B]">{m.index}</td>
                  <td className="px-4 py-3">{m.en}</td>
                  <td className="px-4 py-3 font-devanagari">{m.ne}</td>
                  <td className="px-4 py-3">{GREGORIAN_SPAN_BY_MONTH[m.index]}</td>
                  <td className="px-4 py-3">{m.index === 1 ? '30–31' : '29–32'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-sm text-[#514541]">
          Month names follow the traditional Hindu calendar vocabulary, and the Devanagari forms are
          used in the Nepali script versions of the calendar.
        </p>
      </section>

      {/* H2: Month Lengths and Their Variations */}
      <section aria-labelledby="guide-month-lengths" className="mt-12">
        <h2 id="guide-month-lengths" className="font-display text-2xl font-semibold text-[#241D1B]">
          Month Lengths and Their Variations
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            A common year in the Bikram Sambat has <strong>365 days</strong>. A leap year, called an{" "}
            <strong>Adhik Varsha</strong>, has <strong>366 days</strong>. The extra day is not simply
            dropped into a fixed month; instead, month lengths are recalculated for the year based on
            the solar transit.
          </p>
          <p className="mt-4">
            Individual months therefore vary in length from about <strong>29 to 32 days</strong>. This
            is a deliberate difference from the Gregorian calendar, whose months have fixed lengths
            between 28 and 31 days. In the Nepali system, the variation keeps the solar year aligned
            with the seasons and the sidereal year.
          </p>
        </div>
      </section>

      {/* H2: Bikram Sambat vs Gregorian Calendar */}
      <section aria-labelledby="guide-comparison" className="mt-12">
        <h2 id="guide-comparison" className="font-display text-2xl font-semibold text-[#241D1B]">
          Bikram Sambat vs Gregorian Calendar
        </h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#E9DED7] bg-[#FFFFFF] shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F3ED] text-[#241D1B]">
              <tr>
                <th className="px-4 py-3 font-semibold">Attribute</th>
                <th className="px-4 py-3 font-semibold">Bikram Sambat (BS)</th>
                <th className="px-4 py-3 font-semibold">Gregorian (AD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9DED7] text-[#514541]">
              <tr>
                <td className="px-4 py-3 font-semibold text-[#241D1B]">Era start</td>
                <td className="px-4 py-3">57 BCE</td>
                <td className="px-4 py-3">1 CE</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-[#241D1B]">Current era year</td>
                <td className="px-4 py-3">2083 BS (from April 2026)</td>
                <td className="px-4 py-3">2026 AD</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-[#241D1B]">New year</td>
                <td className="px-4 py-3">1 Baisakh (~13–14 April)</td>
                <td className="px-4 py-3">1 January</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-[#241D1B]">Year length</td>
                <td className="px-4 py-3">365 or 366 days</td>
                <td className="px-4 py-3">365 or 366 days</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-[#241D1B]">Month lengths</td>
                <td className="px-4 py-3">Vary from 29 to 32 days</td>
                <td className="px-4 py-3">Fixed between 28 and 31 days</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-[#241D1B]">Calendar basis</td>
                <td className="px-4 py-3">Solar (sidereal)</td>
                <td className="px-4 py-3">Solar (tropical)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          Because the Bikram Sambat new year falls in mid-April rather than on 1 January, a single
          Gregorian year overlaps with parts of two Bikram Sambat years. For example, 1 Baisakh 2083
          corresponds to 14 April 2026 AD, and 1 Baisakh 2082 corresponded to 14 April 2025 AD. The
          offset between the two calendars is therefore not a constant year difference at every date;
          it depends on where the new year falls.
        </p>
      </section>

      {/* H2: BS to AD Date Conversion */}
      <section aria-labelledby="guide-bs-to-ad" className="mt-12">
        <h2 id="guide-bs-to-ad" className="font-display text-2xl font-semibold text-[#241D1B]">
          BS to AD Date Conversion
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            Converting from Bikram Sambat to Gregorian (AD) is a day-counting process. The MitiPatro
            converter uses a verified reference anchor: <strong>1 Baisakh 2000 BS = 14 April 1943 AD</strong>,
            and it supports Bikram Sambat dates from <strong>2000 BS through 2090 BS</strong>.
          </p>
          <p className="mt-4">
            <strong>Example:</strong> 1 Baisakh 2083 BS corresponds to <strong>14 April 2026 AD</strong>.
          </p>
          <p className="mt-4">
            <strong>Example:</strong> 1 Baisakh 2082 BS corresponds to <strong>14 April 2025 AD</strong>.
          </p>
        </div>
        <div className="mt-6">
          <a
            href="/date-converter"
            onClick={(e) => handleLink(e, '/date-converter')}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-[#A52D25] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8F221B]"
          >
            {ne ? 'BS देखि AD कन्भर्टर खोल्नुहोस्' : 'Open the BS to AD Converter'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* H2: AD to BS Date Conversion */}
      <section aria-labelledby="guide-ad-to-bs" className="mt-12">
        <h2 id="guide-ad-to-bs" className="font-display text-2xl font-semibold text-[#241D1B]">
          AD to BS Date Conversion
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            Converting from Gregorian (AD) to Bikram Sambat is the inverse process. Using the same
            anchor, 14 April 2026 AD maps to <strong>1 Baisakh 2083 BS</strong>, and 13 April 2025 AD
            maps to <strong>1 Baisakh 2082 BS</strong>.
          </p>
          <p className="mt-4">
            The supported range for conversions is <strong>2000 BS to 2090 BS</strong>, which covers
            the Gregorian period from <strong>April 1943</strong> to roughly <strong>April 2034</strong>.
          </p>
        </div>
      </section>

      {/* H2: Nepali Days of the Week */}
      <section aria-labelledby="guide-weekdays" className="mt-12">
        <h2 id="guide-weekdays" className="font-display text-2xl font-semibold text-[#241D1B]">
          Nepali Days of the Week
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            The Nepali week follows the same seven-day cycle used internationally, with names derived
            from Hindu tradition, such as Aaitabaar, Somabara, Mangalabara, Budhabar, Budhabi, Shukrabar,
            and Sannibara. In Nepal, Saturday is observed as the weekly rest day.
          </p>
          <p className="mt-4">
            A Bikram Sambat date therefore includes both the month, day, and year and the weekday, and
            the weekday is used to plan weekly observances and rest days.
          </p>
        </div>
      </section>

      {/* H2: Importance of Bikram Sambat in Nepal */}
      <section aria-labelledby="guide-importance" className="mt-12">
        <h2 id="guide-importance" className="font-display text-2xl font-semibold text-[#241D1B]">
          Importance of Bikram Sambat in Nepal
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            The Bikram Sambat is Nepal&rsquo;s civil calendar and remains central to civic life,
            government records, legal documents, banking, and national holidays. It also anchors the
            calculation of cultural festivals such as Dashain and Tihar, and religious observances
            that depend on lunar positions.
          </p>
          <p className="mt-4">
            Because Nepal uses a solar version of the Bikram Sambat for civil purposes, the civil year
            stays close to the solar seasons, while festival dates frequently draw on lunar
            calculations.
          </p>
        </div>
      </section>

      {/* H2: Nepali Festivals and Their Dates */}
      <section aria-labelledby="guide-festivals" className="mt-12">
        <h2 id="guide-festivals" className="font-display text-2xl font-semibold text-[#241D1B]">
          Nepali Festivals and Their Dates
        </h2>
        <h3 className="mt-6 font-display text-xl font-semibold text-[#241D1B]">
          How festival dates are determined
        </h3>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            Nepali festivals are commonly placed on specific tithis, nakshatras, or lunar phases. For
            example, Dashain and Tihar are tied to particular lunar positions within the year, so
            their Gregorian dates shift from year to year even though the Bikram Sambat year itself is
            solar.
          </p>
          <p className="mt-4">
            A daily <strong>Panchang</strong> brings together the tithi, nakshatra, yoga, karana,
            sunrise and sunset times for a given location, and is used to fix observances.
          </p>
        </div>
        <div className="mt-6">
          <a
            href="/festivals/2083"
            onClick={(e) => handleLink(e, '/festivals/2083')}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-[#A52D25] px-5 py-3 text-sm font-semibold text-[#A52D25] transition-colors hover:bg-[#F8F3ED]"
          >
            {ne ? '२०८३ BS का चाडपर्व हेर्नुहोस्' : 'Browse Festivals for 2083 BS'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* H2: Solar Calendar vs Lunar Calendar */}
      <section aria-labelledby="guide-solar-lunar" className="mt-12">
        <h2 id="guide-solar-lunar" className="font-display text-2xl font-semibold text-[#241D1B]">
          Solar Calendar vs Lunar Calendar
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            The civil Nepali calendar is solar, but traditional Hindu calendars are lunisolar, meaning
            months are anchored to the moon while the year is kept aligned with the solar seasons.
          </p>
          <p className="mt-4">
            In Nepal, the Bikram Sambat used for official and civic purposes is solar, while many
            religious festivals are timed by lunar positions such as the tithi and nakshatra. This
            distinction matters when reading festival dates or comparing the Nepali calendar with
            other Hindu calendars.
          </p>
        </div>
      </section>

      {/* H2: Understanding Tithi */}
      <section aria-labelledby="guide-tithi" className="mt-12">
        <h2 id="guide-tithi" className="font-display text-2xl font-semibold text-[#241D1B]">
          Understanding Tithi
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            A <strong>tithi</strong> is a unit of time equal to one thirtieth of a lunar day — the time
            the Moon takes to move about twelve degrees along the zodiac. A lunar month contains
            thirty tithis, divided into the <strong>Shukla Paksha</strong> (waxing, tithis 1–15) and the{" "}
            <strong>Krishna Paksha</strong> (waning, tithis 16–30).
          </p>
          <p className="mt-4">
            Tithis are used to mark auspicious and restrictive periods for observances, fasting, and
            festivals. Because the lunar day does not always match the solar day exactly, tithi-based
            dates shift relative to the solar calendar.
          </p>
        </div>
      </section>

      {/* H2: Introduction to Nepali Panchanga */}
      <section aria-labelledby="guide-panchang" className="mt-12">
        <h2 id="guide-panchang" className="font-display text-2xl font-semibold text-[#241D1B]">
          Introduction to Nepali Panchanga
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            A <strong>Panchanga</strong> is a daily almanac used in Hindu tradition. In Nepal, the daily
            Panchang lists the tithi, nakshatra, yoga, karana, sunrise and sunset times, and related
            astronomical data for a specific place and date. It is the reference used to align ritual
            calendars with celestial events.
          </p>
          <p className="mt-4">
            The MitiPatro daily Panchang is computed for the Kathmandu region using Asia/Kathmandu
            time (UTC+05:45), and is presented as an educational reference alongside the civil
            Bikram Sambat date.
          </p>
        </div>
      </section>

      {/* H2: Nepali New Year */}
      <section aria-labelledby="guide-new-year" className="mt-12">
        <h2 id="guide-new-year" className="font-display text-2xl font-semibold text-[#241D1B]">
          Nepali New Year
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            The Nepali New Year begins with <strong>1 Baisakh</strong>, the first day of the Bikram
            Sambat year. It falls in mid-April, around <strong>13 or 14 April</strong> in the Gregorian
            calendar.
          </p>
          <p className="mt-4">
            Recent reference dates include 1 Baisakh 2082 BS = 14 April 2025 AD, 1 Baisakh 2083 BS =
            14 April 2026 AD, 1 Baisakh 2084 BS = 14 April 2027 AD, and 1 Baisakh 2085 BS = 13 April 2028
            AD. Because the date shifts slightly from year to year, the New Year is sometimes described
            as falling on 13 or 14 April.
          </p>
        </div>
      </section>

      {/* H2: Traditional Printed Patro vs Digital Nepali Calendar */}
      <section aria-labelledby="guide-patro" className="mt-12">
        <h2 id="guide-patro" className="font-display text-2xl font-semibold text-[#241D1B]">
          Traditional Printed Patro vs Digital Nepali Calendar
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            The <strong>Patro</strong> is the traditional printed Nepali almanac, a yearly publication
            carrying month grids, auspicious times, festivals, and lunar details. Digital Nepali
            calendars now provide the same information through online calendars, printable PDFs, and
            converters.
          </p>
          <p className="mt-4">
            MitiPatro publishes printable monthly calendars for Nepali years 2082–2085 BS, and the
            printable calendar page generates month-by-month pages with Bikram Sambat dates, Gregorian
            equivalents, Saturdays, and public holidays.
          </p>
        </div>
        <div className="mt-6">
          <a
            href="/print-nepali-calendar"
            onClick={(e) => handleLink(e, '/print-nepali-calendar')}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-[#A52D25] px-5 py-3 text-sm font-semibold text-[#A52D25] transition-colors hover:bg-[#F8F3ED]"
          >
            {ne ? 'प्रिन्ट नेपाली पात्रो खोल्नुहोस्' : 'Open the Print Nepali Calendar'} <Printer className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* H2: How to Use an Online Nepali Calendar */}
      <section aria-labelledby="guide-use" className="mt-12">
        <h2 id="guide-use" className="font-display text-2xl font-semibold text-[#241D1B]">
          How to Use an Online Nepali Calendar
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            An online Nepali calendar is useful for quick date lookup, month planning, and festival
            checking. Typical steps:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-base leading-relaxed text-[#514541]">
            <li>Read today&rsquo;s date on the <a href="/aaja-ko-miti" onClick={(e) => handleLink(e, '/aaja-ko-miti')} className="text-[#A52D25] hover:underline">Aaja Ko Miti</a> page.</li>
            <li>Convert dates with the <a href="/date-converter" onClick={(e) => handleLink(e, '/date-converter')} className="text-[#A52D25] hover:underline">BS to AD converter</a>.</li>
            <li>Open a monthly or yearly <a href="/calendar/2083" onClick={(e) => handleLink(e, '/calendar/2083')} className="text-[#A52D25] hover:underline">Nepali calendar grid</a>.</li>
            <li>Review festival listings for the relevant Bikram Sambat year.</li>
          </ul>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {TOOL_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <a
                key={card.path}
                href={card.path}
                onClick={(e) => handleLink(e, card.path)}
                className="rounded-xl border border-[#E9DED7] bg-[#FFFFFF] p-6 transition-colors hover:border-[#A52D25]"
              >
                <Icon className="h-6 w-6 text-[#A52D25]" aria-hidden="true" />
                <p className="mt-3 font-display text-lg font-semibold text-[#241D1B]">{card.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#514541]">{card.description}</p>
                <p className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#A52D25]">
                  Open <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </p>
              </a>
            );
          })}
        </div>
      </section>

      {/* H2: Frequently Asked Questions */}
      <section aria-labelledby="guide-faq" className="mt-12">
        <FaqSection heading={ne ? 'बारम्बार सोधिने प्रश्नहरू' : 'Frequently Asked Questions'} faqs={ne ? neFaqs : faqs} />
      </section>

      {/* H2: Why the BS–AD offset changes */}
      <section aria-labelledby="guide-offset" className="mt-12">
        <h2 id="guide-offset" className="font-display text-2xl font-semibold text-[#241D1B]">
          Why the BS–AD Offset Changes Through the Year
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            The Bikram Sambat year is often described as being 56 or 57 years ahead of the Gregorian
            year, but the exact offset depends on the date. The reason is simple: the Gregorian year
            starts on 1 January, while the Bikram Sambat year starts on 1 Baisakh in mid-April.
          </p>
          <p className="mt-4">
            From 1 January until the day before the Nepali New Year, the BS year is usually 56 years
            ahead of the AD year. From 1 Baisakh onward, the BS year becomes 57 years ahead. For
            example, 15 January 2026 AD falls in BS 2082, while 15 May 2026 AD falls in BS 2083.
            This is why a reliable converter should be used instead of adding a fixed number to the
            year.
          </p>
        </div>
      </section>

      {/* H2: Where Bikram Sambat dates are used */}
      <section aria-labelledby="guide-uses" className="mt-12">
        <h2 id="guide-uses" className="font-display text-2xl font-semibold text-[#241D1B]">
          Where Bikram Sambat Dates Are Used
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            In Nepal, Bikram Sambat dates appear in everyday civic and cultural contexts. Government
            documents, school calendars, newspapers, public notices, bank forms, and local event
            planning commonly use BS dates. At the same time, Gregorian dates are widely used for
            international communication, travel, software systems, and cross-border records.
          </p>
          <p className="mt-4">
            This dual usage is why BS to AD conversion is a practical daily need, not just a
            historical curiosity. A Nepali calendar website is most useful when it shows the BS date,
            Gregorian equivalent, weekday, holidays, and relevant observances together in one place.
          </p>
        </div>
      </section>

      {/* H2: Reading a Nepali Patro */}
      <section aria-labelledby="guide-reading-patro" className="mt-12">
        <h2 id="guide-reading-patro" className="font-display text-2xl font-semibold text-[#241D1B]">
          How to Read a Nepali Patro
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            A traditional Nepali Patro usually shows more than a simple date grid. A typical day cell
            may include the Bikram Sambat day, the Gregorian date, the weekday, a tithi, and markers
            for festivals or public holidays. Some printed Patros also include nakshatra, yoga,
            karana, sunrise, sunset, and auspicious timing notes.
          </p>
          <p className="mt-4">
            When using a digital Nepali calendar, check whether the page is showing a civil BS date, a
            Panchang value, or both. Civil BS dates are used for calendars and planning; Panchang
            values are time-sensitive astronomical calculations and can change during the day.
          </p>
        </div>
      </section>

      {/* H2: References */}
      <section aria-labelledby="guide-references" className="mt-12">
        <h2 id="guide-references" className="font-display text-2xl font-semibold text-[#241D1B]">
          References
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            Historical and astronomical claims in this guide are drawn from published calendar
            references and astronomical sources. Where a claim concerns tradition or attribution, it
            is qualified as traditional rather than presented as conclusively documented fact.
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6">
            <li>
              MitiPatro calendar methodology: reference anchor <strong>1 Baisakh 2000 BS = 14 April 1943
              AD</strong>; supported range 2000–2090 BS, as implemented in <code className="rounded bg-[#F8F3ED] px-1 py-0.5 text-sm">lib/bsData.ts</code> and <code className="rounded bg-[#F8F3ED] px-1 py-0.5 text-sm">lib/bsConverter.ts</code>.
            </li>
            <li>
              Vikram Samvat historical background and traditional attribution:{' '}
              <a href="https://en.wikipedia.org/wiki/Vikram_Samvat" target="_blank" rel="noopener noreferrer" className="text-[#A52D25] hover:underline">
                Wikipedia: Vikram Samvat
              </a>.
            </li>
            <li>
              Bikram Sambat calendar overview and month structure (general reference; verify date-specific claims with primary sources):{' '}
              <a href="https://en.wikipedia.org/wiki/Bikram_Sambat" target="_blank" rel="noopener noreferrer" className="text-[#A52D25] hover:underline">
                Wikipedia: Bikram Sambat
              </a>.
            </li>
            <li>
              Hindu astronomical timekeeping tradition (general reference):{' '}
              <a href="https://en.wikipedia.org/wiki/Surya_Siddhanta" target="_blank" rel="noopener noreferrer" className="text-[#A52D25] hover:underline">
                Wikipedia: Surya Siddhanta
              </a>.
            </li>
          </ul>
          <p className="mt-4 text-sm text-[#514541]">
            External links are provided for general reference. For official holiday or legal date
            confirmation, consult official Government of Nepal publications.
          </p>
        </div>
      </section>

      {/* H2: About / disclaimer */}
      <section aria-labelledby="guide-about" className="mt-12">
        <h2 id="guide-about" className="font-display text-2xl font-semibold text-[#241D1B]">
          About MitiPatro
        </h2>
        <div className="mt-4 max-w-3xl text-base leading-relaxed text-[#514541]">
          <p>
            MitiPatro is an independent Nepali calendar platform that provides Bikram Sambat dates,
            BS to AD conversion, monthly calendars, festivals, holidays, and Panchang-based
            information. Calendar dates and holiday listings are provided for general reference; they
            are not an official government calendar, and important dates should be confirmed with
            official sources.
          </p>
        </div>
      </section>
    </div>
  );
};