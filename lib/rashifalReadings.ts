// lib/rashifalReadings.ts
//
// Rashifal reading content — position-based (Moon position counted from the
// reader's sign), shared by all 12 rashis. Daily only.
//
// EDITORIAL POLICY:
// - Readings are keyed by position (1–12) and variant.
// - Same reading text applies to all signs at the same position.
// - Multiple variants per position enable deterministic daily rotation.
// - Approved readings must have source === 'original-editorial'
//   and non-empty textNe.
// - Unapproved readings must never render.
// - Editorial readings are not verified astrological predictions.

export type RashifalVariant = "a" | "b" | "c";

export interface RashifalReading {
  position: number;
  variant: RashifalVariant;
  textNe: string;
  /** Original-editorial English translation of textNe; not a verified astrological prediction. */
  textEn?: string;
  source: string;
  approved: boolean;
  updatedAt?: string;
  luckyColorNe?: string;
  luckyColorEn?: string;
  luckyNumber?: number | string;
}

// One approved editorial reading per position.
// Variants b and c remain unpublished placeholders.

export const RASHIFAL_READINGS: RashifalReading[] = [
  // Position 1
  {
    position: 1,
    variant: "a",
    textNe:
      "आज आफ्ना प्राथमिकतामा ध्यान दिनुहोस्। नयाँ काम सुरु गर्नुअघि योजना स्पष्ट बनाउँदा सहज हुनेछ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "रातो",
    luckyColorEn: "Red",
    luckyNumber: 9,
    textEn:
      "Focus on your priorities today. Clarifying your plan before starting new work will make things easier.",
  },
  {
    position: 1,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 1,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 2
  {
    position: 2,
    variant: "a",
    textNe:
      "आर्थिक तथा पारिवारिक विषयमा सोचविचार गरेर निर्णय लिनुहोस्। अनावश्यक खर्चभन्दा बचतलाई प्राथमिकता दिनु राम्रो हुनेछ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "सेतो",
    luckyColorEn: "White",
    luckyNumber: 6,
    textEn:
      "Think through financial and family matters before making decisions. Prioritizing savings over unnecessary expenses will be better.",
  },
  {
    position: 2,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 2,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 3
  {
    position: 3,
    variant: "a",
    textNe:
      "आज कुराकानी र विचार आदानप्रदानका लागि समय निकाल्नुहोस्। आफ्ना कुरा स्पष्ट राख्दा गलतफहमी कम गर्न मद्दत पुग्नेछ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "हरियो",
    luckyColorEn: "Green",
    luckyNumber: 5,
    textEn:
      "Set aside time today for conversation and exchange of ideas. Keeping your words clear will help reduce misunderstandings.",
  },
  {
    position: 3,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 3,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 4
  {
    position: 4,
    variant: "a",
    textNe:
      "घरपरिवार र व्यक्तिगत जीवनलाई केही समय दिनुहोस्। शान्त वातावरणमा बिताएको समयले मन हल्का बनाउन सक्छ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "दूधिया सेतो",
    luckyColorEn: "Milky white",
    luckyNumber: 2,
    textEn:
      "Give some time to your family and personal life. Time spent in a peaceful environment can lighten the mind.",
  },
  {
    position: 4,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 4,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 5
  {
    position: 5,
    variant: "a",
    textNe:
      "आफ्नो सिर्जनात्मक सोच र क्षमतामा विश्वास राख्नुहोस्। नयाँ विचार अघि सार्दा अरूको सुझाव पनि सुन्नु उपयोगी हुनेछ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "पहेंलो",
    luckyColorEn: "Yellow",
    luckyNumber: 1,
    textEn:
      "Trust your creative thinking and abilities. Listening to others’ suggestions while moving forward with new ideas will be useful.",
  },
  {
    position: 5,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 5,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 6
  {
    position: 6,
    variant: "a",
    textNe:
      "अधुरा कामलाई क्रमशः पूरा गर्ने प्रयास गर्नुहोस्। समय व्यवस्थापन र नियमितताले आजको काम सहज बनाउन सक्छ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "गाढा हरियो",
    luckyColorEn: "Dark green",
    luckyNumber: 5,
    textEn:
      "Try to complete unfinished work gradually. Time management and regularity can make today’s work easier.",
  },
  {
    position: 6,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 6,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 7
  {
    position: 7,
    variant: "a",
    textNe:
      "सम्बन्ध र साझेदारीमा आपसी समझदारीलाई महत्व दिनुहोस्। निर्णय गर्दा दुवै पक्षको विचार सुन्नु राम्रो हुनेछ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "गुलाबी",
    luckyColorEn: "Pink",
    luckyNumber: 7,
    textEn:
      "Give importance to mutual understanding in relationships and partnerships. When making decisions, listening to both sides will be good.",
  },
  {
    position: 7,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 7,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 8
  {
    position: 8,
    variant: "a",
    textNe:
      "महत्वपूर्ण निर्णयमा हतार नगर्नुहोस्। कुनै विषय अस्पष्ट भए थप जानकारी लिएर मात्र अघि बढ्नु उपयुक्त हुनेछ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "रातो वा मरुन",
    luckyColorEn: "Red or maroon",
    luckyNumber: 9,
    textEn:
      "Do not rush important decisions. If any matter is unclear, proceeding only after getting more information will be appropriate.",
  },
  {
    position: 8,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 8,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 9
  {
    position: 9,
    variant: "a",
    textNe:
      "नयाँ कुरा सिक्ने र आफ्नो ज्ञान विस्तार गर्ने अवसर खोज्नुहोस्। फरक दृष्टिकोणले कुनै समस्याको नयाँ समाधान देखाउन सक्छ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "पहेंलो",
    luckyColorEn: "Yellow",
    luckyNumber: 3,
    textEn:
      "Look for opportunities to learn new things and expand your knowledge. A different perspective can reveal a new solution to any problem.",
  },
  {
    position: 9,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 9,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 10
  {
    position: 10,
    variant: "a",
    textNe:
      "काम र जिम्मेवारीलाई प्राथमिकताका आधारमा व्यवस्थित गर्नुहोस्। निरन्तर प्रयासले महत्वपूर्ण काम अघि बढाउन सहयोग गर्नेछ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "नीलो",
    luckyColorEn: "Blue",
    luckyNumber: 8,
    textEn:
      "Organize work and responsibilities by priority. Continuous effort will help move important work forward.",
  },
  {
    position: 10,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 10,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 11
  {
    position: 11,
    variant: "a",
    textNe:
      "मित्रता र सामाजिक सम्बन्धका लागि समय निकाल्नुहोस्। अरूसँग विचार साझा गर्दा नयाँ सम्भावना पहिचान गर्न सक्नुहुनेछ।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "आसमानी नीलो",
    luckyColorEn: "Sky blue",
    luckyNumber: 8,
    textEn:
      "Set aside time for friendship and social relationships. Sharing ideas with others can help you identify new possibilities.",
  },
  {
    position: 11,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 11,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },

  // Position 12
  {
    position: 12,
    variant: "a",
    textNe:
      "आज आफ्नो आराम र मानसिक शान्तिलाई पनि महत्व दिनुहोस्। आवश्यकताभन्दा बढी जिम्मेवारी नलिई कामलाई सन्तुलित राख्नुहोस्।",
    source: "original-editorial",
    approved: true,
    updatedAt: "2026-11-21",
    luckyColorNe: "पहेंलो वा केसरिया",
    luckyColorEn: "Yellow or saffron",
    luckyNumber: 3,
    textEn:
      "Give importance today to your rest and mental peace as well. Keep work balanced by not taking on more responsibility than needed.",
  },
  {
    position: 12,
    variant: "b",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
  {
    position: 12,
    variant: "c",
    textNe: "SAMPLE, not for publication",
    source: "unsourced",
    approved: false,
  },
];
