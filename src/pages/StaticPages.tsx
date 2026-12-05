import React from "react";
import { useLocale } from '../../contexts/LocaleContext';

const CONTACT_EMAIL = "utsavghimire34@gmail.com";

interface StaticPageProps {
  page: "about" | "contact" | "privacy" | "terms";
  onNavigate: (path: string) => void;
}

export const StaticPages: React.FC<StaticPageProps> = ({
  page,
  onNavigate,
}) => {
  const { locale, t } = useLocale();
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <article className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-stone-500">
        <a
          href="/"
          onClick={(e) => handleLink(e, "/")}
          className="hover:text-[#9A3412] hover:underline"
        >
          {t('staticPages.breadcrumbHome')}
        </a>
        <span className="mx-2">/</span>
        <span className="capitalize text-stone-800">
          {locale === 'ne'
            ? page === 'about' ? 'बारे' : page === 'contact' ? 'सम्पर्क' : page === 'privacy' ? 'गोपनीयता' : 'प्रयोग सर्तहरू'
            : page}
        </span>
      </nav>

      {page === "about" && (
        <div className="mt-4 space-y-6 text-stone-700">
          <h1 className="font-display text-3xl font-semibold text-stone-900 sm:text-4xl">
            About MitiPatro &amp; Calendar Methodology
          </h1>
          <p className="text-base leading-relaxed">
            {locale === 'ne' ? t('staticPages.aboutSection1') : t('staticPages.aboutSection1')}
          </p>
          <p className="text-sm leading-relaxed">
            {locale === 'ne'
              ? <>मितिपत्रो <strong>उत्सव घिमिरे</strong> (निर्माता तथा विकासकर्ता, MitiPatro) द्वारा बनाइएको र सञ्चालन गरिएको हो। यसको उद्देश्य नेपाली प्रयोगकर्ताहरूका लागि वि.सं. मिति, ई.सं. रूपान्तरण, बिदा, पर्व, पात्रो जानकारी र उपयोगी मिति उपकरणहरू स्पष्ट रूपमा उपलब्ध गराउनु हो।</>
              : <>MitiPatro is created and maintained by <strong>Utsav Ghimire</strong>, Creator &amp; Developer of MitiPatro. The site is built to help people in Nepal and the Nepali diaspora check Bikram Sambat (BS) dates, convert BS and AD dates, and find calendar, holiday, festival, and related date tools in one place.</>}
          </p>

          <h2 className="font-display text-2xl font-semibold text-stone-900">
            {locale === 'ne' ? 'मितिपत्रोमा के उपलब्ध छ' : 'What You Can Do on MitiPatro'}
          </h2>
          <p className="text-sm leading-relaxed">
            {locale === 'ne'
              ? 'मितिपत्रोमा आजको नेपाली मिति (Aaja Ko Miti), वि.सं.–ई.सं. मिति रूपान्तरण, BS पात्रो महिना/वर्ष पृष्ठहरू, सार्वजनिक बिदा र पर्व सूची, नेपाली पात्रो मार्गदर्शन पृष्ठ, र मिति सम्बन्धी उपयोगी उपकरणहरू उपलब्ध छन्। केही सुविधाहरू (जस्तै पञ्चाङ्ग/राशिफल/कुण्डली सम्बन्धी सामग्री) स्पष्ट सूचनासहित प्रदान गरिन्छन् र आधिकारिक वा व्यक्तिगत सल्लाहको विकल्प होइनन्।'
              : 'MitiPatro includes today’s Nepali date (Aaja Ko Miti), a BS–AD date converter, monthly and yearly BS calendar pages, public holiday and festival listings, a Nepali calendar guide, and practical date tools. Some features (such as Panchang, Rashifal, or Kundali-related content where available) are provided with clear context and are not a substitute for official notices or personal professional advice.'}
          </p>

          <h2 className="font-display text-2xl font-semibold text-stone-900">
            {locale === 'ne' ? 'पात्रो तथ्यांक र रूपान्तरण विधि' : 'Calendar Data and Conversion Method'}
          </h2>
          <p className="text-sm leading-relaxed">
            {locale === 'ne'
              ? <>साइटले समर्थित प्रत्येक वर्षको बारह वि.सं. महिनाको लम्बाइको सङ्ग्रहित तालिका प्रयोग गर्दछ। रूपान्तरण सन्दर्भ मिति <strong>१ वैशाख २००० वि.सं. = १४ अप्रिल १९४३ ई.सं.</strong> बाट दिनहरू गणना गर्दछ; यो दोहोर्याउने लीप-वर्ष नियमबाट मितिहरू अनुमान गर्दैन वा पात्रो तथ्यांक लाइव सेवा प्राप्त गर्दैन।</>
              : <>The site uses a stored table of the twelve BS month lengths for each supported year. Conversion counts days from the reference date <strong>1 Baisakh 2000 BS = 14 April 1943 AD</strong>; it does not estimate dates from a repeating leap-year rule or fetch calendar data from a live service.</>}
          </p>
          <p className="text-sm leading-relaxed">
            {locale === 'ne'
              ? <>वि.सं. महिना-लम्बाइ तालिका पात्रो तथ्यांकसँगै सङ्ग्रहित छ; रूपान्तरण कड माथिको सन्दर्भबाट दिनहरू गणना गर्दछ। तथ्यांक नोटहरूमा <code>nepali-date-converter</code>, <code>bikram-sambat</code>, र <code>@sbmdkl/nepali-date-converter</code> तुलना सन्दर्भको रूपमा सूचीबद्ध छन्।</>
              : <>The BS month-length table is stored with the calendar data; the conversion code counts from the anchor above instead of fetching dates from a live service. The data notes list <code>nepali-date-converter</code>, <code>bikram-sambat</code>, and <code>@sbmdkl/nepali-date-converter</code> as comparison references.</>}
          </p>

          <h2 className="font-display text-2xl font-semibold text-stone-900">
            {locale === 'ne' ? 'मितिहरू कसरी जाँच गरिन्छ' : 'How Dates Are Checked'}
          </h2>
          <p className="text-sm leading-relaxed">
            {locale === 'ne'
              ? 'स्वचालित परीक्षणहरूले सन्दर्भ, चयनित मिति जोडीहरू, नमुना राउन्ड ट्रिपहरू र बिदा प्रविष्टिहरूको लागि सङ्ग्रहित ई.सं. समकक्षहरूको विरुद्ध रूपान्तरणकको जाँच गर्छन्। यी जाँचहरूले आन्तरिक एकरूपता देखाउँछन्; तिनीहरूले प्रत्येक महिना लम्बाइ वा बिदाको स्रोत शुद्धता स्थापना गर्दैनन्।'
              : 'Automated tests check the converter against the anchor, selected date pairs, sampled round trips, and stored AD equivalents for holiday entries. These checks show internal consistency; they do not establish the source accuracy of every month length or holiday.'}
          </p>
          <p className="text-sm leading-relaxed">
            {locale === 'ne'
              ? 'बिदा रेकर्डहरूमा हाल खाली स्रोत क्षेत्रहरू छन्, त्यसैले कुनै प्रति-प्रविष्टि उद्धरण दिइएको छैन। मितिहरू क्षेत्र अनुसार वा प्रकाशनपछि परिवर्तन हुन सक्छन्। महत्त्वपूर्ण बिदाहरूको लागि सान्दर्भिक सरकारी सूचनासँग पुष्टि गर्नुहोस्। त्रुटि रिपोर्ट गर्न, वि.सं. मिति, देखाइएको ई.सं. मिति, बिदाको नाम, पृष्ठ URL, र स्रोत लिंक वा सन्दर्भ समावेश गर्नुहोस् जब उपलब्ध छ।'
              : 'Holiday records currently have empty source fields, so no per-entry citation is provided. Dates may also vary by region or change after publication. Confirm important holidays with the relevant government notice. To report an error, email the BS date, the displayed AD date, the holiday name, page URL, and a source link or reference when available.'}
          </p>

          <h2 className="font-display text-2xl font-semibold text-stone-900">
            {locale === 'ne' ? 'नेपाल समय' : 'Nepal Time'}
          </h2>
          <p className="text-sm leading-relaxed">
            {locale === 'ne'
              ? 'आजको मिति पृष्ठले आज काठमाडौं समयक्षेत्र (नेपाल मानक समय, UTC+०५:४५) प्रयोग गरेर निर्धारण गर्दछ, उपकरणको स्थानीय समयको सट्टा।'
              : 'The Aaja Ko Miti page determines today using the Asia/Kathmandu timezone (Nepal Standard Time, UTC+05:45), rather than the device’s local timezone.'}
          </p>
        </div>
      )}

      {page === "contact" && (
        <div className="mt-4 space-y-6 text-stone-700">
          <h1 className="font-display text-3xl font-semibold text-stone-900 sm:text-4xl">
            Contact MitiPatro
          </h1>
          <p className="text-sm leading-relaxed">
            Email us to report a BS-to-AD conversion issue, holiday date or name
            correction, regional observance, accessibility problem, or a general
            question about MitiPatro. Include the BS date, the AD date shown,
            the page URL, and a source link or reference for a holiday
            correction when available.
          </p>
          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <p className="text-sm text-stone-700">
              Email:{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-[#9A3412] hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
            <p className="mt-3 text-xs leading-relaxed text-stone-500">
              This link opens your email app. MitiPatro does not use a contact
              form and does not store contact-form submissions. Reports are
              reviewed as time allows. Response time is not guaranteed.
            </p>
          </div>
        </div>
      )}

      {page === "privacy" && (
        <div className="mt-4 space-y-5 text-sm leading-relaxed text-stone-700">
          <h1 className="font-display text-3xl font-semibold text-stone-900 sm:text-4xl">
            Privacy Policy
          </h1>
          <p>
            MitiPatro provides calendar, date-conversion, holiday, festival, and
            related informational tools. MitiPatro does not currently provide
            user accounts or a contact form, and the date-converter inputs you
            enter are processed in your browser for the conversion feature. If
            you email us, your email provider and the recipient handle that
            message.
          </p>

          <h2 className="font-display text-xl font-semibold text-stone-900">
            Information You Provide
          </h2>
          <p>
            If you contact us by email, we receive the information you choose to
            include (such as your email address, message, and any date/URL/source
            details you send). MitiPatro does not use a website contact-form
            database.
          </p>

          <h2 className="font-display text-xl font-semibold text-stone-900">
            Hosting and Technical Logs
          </h2>
          <p>
            When you visit MitiPatro, your browser requests pages from the site
            host. The hosting provider may process technical request and security
            information (such as IP address, requested URL, user-agent, and
            timestamps) in server logs. Those logs are controlled by the hosting
            provider’s systems.
          </p>

          <h2 className="font-display text-xl font-semibold text-stone-900">
            Analytics
          </h2>
          <p>
            MitiPatro uses Vercel Analytics to understand site usage and
            performance (for example, page views and web-vitals measurements).
            This is used to operate and improve the site. For details on how
            Vercel handles data, see Vercel’s privacy information.
          </p>

          <h2 className="font-display text-xl font-semibold text-stone-900">
            Cookies and Advertising
          </h2>
          <p>
            MitiPatro does not currently display Google AdSense ads by default.
            Ad slots are hidden unless the site operator sets{" "}
            <code>ADS_ENABLED=true</code> and provides an AdSense client ID. If
            Google AdSense is enabled in the future, Google and its partners may
            use cookies or similar technologies to serve, measure, and
            personalize ads, subject to your region, consent choices, and
            Google’s policies. You can review Google ad settings at{" "}
            <a
              href="https://adssettings.google.com"
              className="text-[#9A3412] hover:underline"
            >
              Google Ad Settings
            </a>
            {" "}and learn more at{" "}
            <a
              href="https://policies.google.com/technologies/ads"
              className="text-[#9A3412] hover:underline"
            >
              Google’s advertising policies/technologies page
            </a>
            .
          </p>

          <h2 className="font-display text-xl font-semibold text-stone-900">
            External Links
          </h2>
          <p>
            MitiPatro may link to external websites (for example, references or
            Google settings pages). Those sites have their own privacy policies
            and practices.
          </p>

          <h2 className="font-display text-xl font-semibold text-stone-900">
            Contact
          </h2>
          <p>
            For privacy-related questions, contact{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#9A3412] hover:underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
      )}

      {page === "terms" && (
        <div className="mt-4 space-y-5 text-sm leading-relaxed text-stone-700">
          <h1 className="font-display text-3xl font-semibold text-stone-900 sm:text-4xl">
            Terms of Use
          </h1>
          <p>
            MitiPatro provides Nepali calendar, BS–AD conversion, holiday,
            festival, and related informational tools for general reference. By
            using this website, you agree to use it lawfully and responsibly.
          </p>

          <h2 className="font-display text-xl font-semibold text-stone-900">
            Informational Use Only
          </h2>
          <p>
            Calendar dates, conversions, holiday/festival listings, Panchang,
            Rashifal, Kundali, and other content are provided for general
            informational purposes. They may contain errors, vary by source or
            region, or change after publication. MitiPatro is independent and is
            not an official government calendar or an official Nepal Panchanga
            publication.
          </p>

          <h2 className="font-display text-xl font-semibold text-stone-900">
            Verify Important Dates
          </h2>
          <p>
            Confirm holidays, ritual timings, travel, legal, financial, medical,
            religious, or other time-sensitive decisions with the relevant
            official or qualified source before relying on them.
          </p>

          <h2 className="font-display text-xl font-semibold text-stone-900">
            Content and Availability
          </h2>
          <p>
            We may update, correct, or remove content and features at any time.
            The site is provided on an “as available” basis without guarantees of
            uninterrupted availability.
          </p>

          <h2 className="font-display text-xl font-semibold text-stone-900">
            Contact
          </h2>
          <p>
            If you find an error, please contact{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#9A3412] hover:underline">
              {CONTACT_EMAIL}
            </a>
            {" "}with the page URL and supporting details.
          </p>
        </div>
      )}
    </article>
  );
};
