export type Locale = 'en' | 'ne';

export interface LocaleDictionary {
  common: {
    loading: string;
    retry: string;
    submit: string;
    generate: string;
    reset: string;
    error: string;
    success: string;
    notAvailable: string;
  };
  navigation: {
    today: string;
    calendar: string;
    holidays: string;
    rashifal: string;
    panchang: string;
    kundali: string;
    about: string;
    contact: string;
    dateConverter: string;
  };
  kundali: {
    title: string;
    subtitle: string;
    birthDetails: string;
    birthDate: string;
    birthTime: string;
    birthPlace: string;
    bsYear: string;
    bsMonth: string;
    bsDay: string;
    calculate: string;
    chartSummary: string;
    lagna: string;
    ayanamsha: string;
    mahadasha: string;
    antardasha: string;
    graha: string;
    rashi: string;
    house: string;
    nakshatra: string;
    pada: string;
    aiReading: string;
    generateReading: string;
    askJyotish: string;
    match: {
      modes: {
        label: string;
        single: string;
        match: string;
      };
      dateSystem: {
        ad: string;
        bs: string;
      };
      title: string;
      subtitle: string;
      partnerA: string;
      partnerB: string;
      partnerAHint: string;
      partnerBHint: string;
      calculate: string;
      calculating: string;
      scoreTitle: string;
      scoreOf: string;
      percentLabel: string;
      tiers: {
        low: string;
        fair: string;
        good: string;
        excellent: string;
      };
      doshaTitle: string;
      doshas: {
        nadi: string;
        bhakoot: string;
        gana: string;
        none: string;
        cancelled: string;
        active: string;
      };
      cancellations: {
        sameNakshatra: string;
        sameLord: string;
        friendlyLords: string;
      };
      manglik: {
        title: string;
        none: string;
        one: string;
        both: string;
        partial: string;
        full: string;
        cancelled: string;
        active: string;
        house: string;
      };
      kootaTitle: string;
      kootaNames: {
        varna: string;
        vashya: string;
        tara: string;
        yoni: string;
        grahaMaitri: string;
        gana: string;
        bhakoot: string;
        nadi: string;
      };
      pointsOf: string;
      summaryTitle: string;
      moonLine: string;
      lagnaLine: string;
      marsLine: string;
      emptyScore: string;
      insightsTitle: string;
      generateInsights: string;
      generatingInsights: string;
      regenerateInsights: string;
      verdictTitle: string;
      strengthsTitle: string;
      challengesTitle: string;
      doshaGuidanceTitle: string;
      adviceTitle: string;
      insightsUnavailable: string;
      qaTitle: string;
      qaHint: string;
      qaPlaceholder: string;
      ask: string;
      askingLabel: string;
      suggestedTitle: string;
      suggestion1: string;
      suggestion2: string;
      suggestion3: string;
      disclaimer: string;
    };
  };
  dasha: {
    unavailable: string;
    mahadasha: string;
    antardasha: string;
  };
  errors: {
    invalidBirthDetails: string;
    chartCalculationFailed: string;
    birthDetailsRequired: string;
    emptyQuestion: string;
    questionTooLong: string;
    rateLimited: string;
    network: string;
    invalidResponse: string;
    readingFailed: string;
    questionFailed: string;
    matchFailed: string;
  };
  loadingStates: {
    chart: string;
    reading: string;
    asking: string;
    matching: string;
  };
  footer: {
    description: string;
    range: string;
    calendarsTools: string;
    today: string;
    rashifal: string;
    panchang: string;
    converter: string;
    kundali: string;
    dateDifference: string;
    ageCalculator: string;
    numberConverter: string;
    calendarYear: string;
    publicHolidays: string;
    editorialPolicies: string;
    about: string;
    contact: string;
    privacy: string;
    terms: string;
    sitemap: string;
    copyright: string;
    timezone: string;
  };
  routes: {
    home: string;
    todayTitle: string;
    todaySubtitle: string;
    converterTitle: string;
    converterSubtitle: string;
    moreTools: string;
    referenceDates: string;
    rashifalSampleTitle: string;
  };
  jyotish: {
    aiTitle: string;
    traditionalGuidance: string;
    regenerate: string;
    retry: string;
    loading: string;
    chartIndicators: string;
    overview: string;
    personality: string;
    career: string;
    relationships: string;
    dashaTransit: string;
    remedies: string;
    noRemedies: string;
    disclaimer: string;
    questionLabel: string;
    answerLabel: string;
    house: string;
    graha: string;
    sadeSati: string;
    notActive: string;
    suggestedQuestions: string;
    starterDasha: string;
    starterCareer: string;
    starterRelationships: string;
    starterSadeSati: string;
    questionPlaceholder: string;
  };
  multiDasha: {
    title: string;
    subtitle: string;
    tabs: {
      vimshottari: string;
      yogini: string;
      tribhagi: string;
    };
    mahadasha: string;
    antardasha: string;
    pratyantardasha: string;
    active: string;
    notAvailable: string;
    startDate: string;
    endDate: string;
    bsDate: string;
    adDate: string;
    shloka: string;
    plainSummary: string;
    toggleView: string;
    askAI: string;
    asking: string;
    notImplemented: string;
  };
  planetaryTable: {
    title: string;
    subtitle: string;
    columns: {
      graha: string;
      rashi: string;
      degree: string;
      nakshatra: string;
      pada: string;
      house: string;
      dignity: string;
    };
    lagna: string;
    retrograde: string;
    combust: string;
    askAboutPlanet: string;
    dignity: {
      exalted: string;
      debilitated: string;
      own_sign: string;
      moolatrikona: string;
      friendly: string;
      neutral: string;
      enemy: string;
    };
  };
  calendar: {
    monthTitle: (params: { month: string; year: number }) => string;
    months: {
      en: string[];
      ne: string[];
    };
    weekdays: {
      en: string[];
      shortEn: string[];
      ne: string[];
      shortNe: string[];
    };
    tithi: {
      names: {
        en: string[];
        ne: string[];
      };
      paksha: {
        shukla: string;
        krishna: string;
      };
    };
    nakshatra: {
      names: {
        en: string[];
        ne: string[];
      };
    };
    today: string;
    weeklyRest: string;
    noHolidayListed: string;
    eventsAndObservances: string;
    bsMonthSelect: string;
    bsYearSelect: string;
    quickConverter: string;
    fullTool: string;
    upcomingHolidays: string;
    allHolidays: string;
    browseYears: string;
    faqsHeading: string;
    printCalendar: string;
    openMonthlyCalendars: string;
  };
  holidayType: {
    national: string;
    cultural: string;
    civic: string;
    regional: string;
    women: string;
    women_only: string;
  };
  converter: {
    bsYear: string;
    adYear: string;
    bsMonth: string;
    adMonth: string;
    bsDay: string;
    adDay: string;
    bsToAd: string;
    adToBs: string;
    today: string;
    swapDirection: string;
    gregorianEquivalent: string;
    bikramSambatEquivalent: string;
    bsIso: string;
    adIso: string;
    viewCalendar: string;
    relativeBadge: string;
    invalidBsDate: string;
    invalidAdDate: string;
  };
  staticPages: {
    about: string;
    contact: string;
    privacy: string;
    terms: string;
    aboutTitle: string;
    contactTitle: string;
    privacyTitle: string;
    termsTitle: string;
    breadcrumbHome: string;
    aboutSection1: string;
    aboutSection2: string;
    aboutSection3: string;
    aboutSection4: string;
    contactSection1: string;
    privacySection1: string;
    privacySection2: string;
    privacySection3: string;
    privacySection4: string;
    termsSection1: string;
  };
}
