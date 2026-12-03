// lib/rashifalPeriod.ts
//
// BS period helpers for Monthly/Yearly Rashifal. No protected files are edited.
// Reuses lib/bsConverter for BS↔AD and Kathmandu today. All boundaries are
// inclusive BS calendar days converted to AD for astronomy.
//
// NOT astronomical prediction. NOT official. NOT fully validated.

import { adToBs, bsToAd, getTodayNepal } from './bsConverter.js';
import { BS_MONTHS } from './bsData.js';

export type RashifalPeriodKind = 'daily' | 'monthly' | 'yearly';

export interface BsYmd {
  year: number;
  month: number; // 1..12
  day: number;
}

export interface PeriodBounds {
  kind: RashifalPeriodKind;
  bsStart: BsYmd;
  bsEnd: BsYmd;
  adStart: { year: number; month: number; day: number };
  adEnd: { year: number; month: number; day: number };
  /** UTC instant at 00:00 NPT on adStart. */
  startUtc: Date;
  /** UTC instant at 23:59:59.999 NPT on adEnd. */
  endUtc: Date;
  /** Human BS label pieces. */
  bsYear: number;
  bsMonth?: number;
  labelEn: string;
  labelNe: string;
}

const NPT_OFFSET_MS = (5 * 3600 + 45 * 60) * 1000;

export const BS_MIN_YEAR = 2000;
export const BS_MAX_YEAR = 2090;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function bsMonthName(month: number, locale: 'en' | 'ne'): string {
  const meta = BS_MONTHS[month - 1];
  if (!meta) return String(month);
  return locale === 'ne' ? meta.ne : meta.en;
}

/** Days in a BS month from existing bsData (29..32). */
export function bsMonthDays(bsYear: number, bsMonth: number): number {
  // Use adToBs on first day of next month minus one day as a robust check.
  // Prefer direct table when available; fall back to conversion probing.
  const first = bsToAd(bsYear, bsMonth, 1);
  const nextMonth = bsMonth === 12
    ? bsToAd(bsYear + 1, 1, 1)
    : bsToAd(bsYear, bsMonth + 1, 1);
  const msPerDay = 86400000;
  const firstUtc = Date.UTC(first.year, first.month - 1, first.day);
  const nextUtc = Date.UTC(nextMonth.year, nextMonth.month - 1, nextMonth.day);
  const days = Math.round((nextUtc - firstUtc) / msPerDay);
  return days > 0 ? days : 30;
}

export function nptMidnightToUtc(ad: { year: number; month: number; day: number }): Date {
  // 00:00 NPT = 18:45 UTC previous day.
  return new Date(Date.UTC(ad.year, ad.month - 1, ad.day, 0, 0, 0, 0) - NPT_OFFSET_MS);
}

export function assertSupportedBsYear(bsYear: number): void {
  if (!Number.isInteger(bsYear) || bsYear < BS_MIN_YEAR || bsYear > BS_MAX_YEAR) {
    throw new RangeError(`Unsupported BS year: ${bsYear}. Supported range is ${BS_MIN_YEAR}..${BS_MAX_YEAR}.`);
  }
}

function adToBsSafe(ad: { year: number; month: number; day: number }): BsYmd {
  const r = adToBs({ year: ad.year, month: ad.month, day: ad.day });
  return { year: r.year, month: r.month, day: r.day };
}

/** Single BS day period (NPT day), for daily archive. */
export function dailyPeriod(bsYear: number, bsMonth: number, bsDay: number): PeriodBounds {
  assertSupportedBsYear(bsYear);
  if (!Number.isInteger(bsMonth) || bsMonth < 1 || bsMonth > 12) throw new RangeError(`Invalid BS month: ${bsMonth}.`);
  const days = bsMonthDays(bsYear, bsMonth);
  if (!Number.isInteger(bsDay) || bsDay < 1 || bsDay > days) throw new RangeError(`Invalid BS day: ${bsDay}.`);
  const ad = bsToAd(bsYear, bsMonth, bsDay);
  const adDate = { year: ad.year, month: ad.month, day: ad.day };
  const startUtc = nptMidnightToUtc(adDate);
  const endUtc = new Date(startUtc.getTime() + 86400000 - 1);
  return {
    kind: 'daily',
    bsStart: { year: bsYear, month: bsMonth, day: bsDay },
    bsEnd: { year: bsYear, month: bsMonth, day: bsDay },
    adStart: adDate, adEnd: adDate, startUtc, endUtc, bsYear, bsMonth,
    labelEn: `${bsMonthName(bsMonth, 'en')} ${bsDay}, ${bsYear} BS`,
    labelNe: `${bsMonthName(bsMonth, 'ne')} ${bsDay}, ${bsYear} वि.सं.`,
  };
}

export function monthlyPeriod(bsYear: number, bsMonth: number): PeriodBounds {
  assertSupportedBsYear(bsYear);
  if (!Number.isInteger(bsMonth) || bsMonth < 1 || bsMonth > 12) {
    throw new RangeError(`Invalid BS month: ${bsMonth}. Must be 1..12.`);
  }
  const days = bsMonthDays(bsYear, bsMonth);
  const bsStart: BsYmd = { year: bsYear, month: bsMonth, day: 1 };
  const bsEnd: BsYmd = { year: bsYear, month: bsMonth, day: days };
  const adStart = bsToAd(bsStart.year, bsStart.month, bsStart.day);
  const adEnd = bsToAd(bsEnd.year, bsEnd.month, bsEnd.day);
  const startUtc = nptMidnightToUtc({ year: adStart.year, month: adStart.month, day: adStart.day });
  // end of adEnd NPT day = start of next NPT day minus 1 ms
  const endNptStart = nptMidnightToUtc({ year: adEnd.year, month: adEnd.month, day: adEnd.day });
  const endUtc = new Date(endNptStart.getTime() + 86400000 - 1);
  return {
    kind: 'monthly',
    bsStart,
    bsEnd,
    adStart: { year: adStart.year, month: adStart.month, day: adStart.day },
    adEnd: { year: adEnd.year, month: adEnd.month, day: adEnd.day },
    startUtc,
    endUtc,
    bsYear,
    bsMonth,
    labelEn: `${bsMonthName(bsMonth, 'en')} ${bsYear} BS`,
    labelNe: `${bsMonthName(bsMonth, 'ne')} ${bsYear} वि.सं.`,
  };
}

export function yearlyPeriod(bsYear: number): PeriodBounds {
  assertSupportedBsYear(bsYear);
  const bsStart: BsYmd = { year: bsYear, month: 1, day: 1 };
  const lastMonthDays = bsMonthDays(bsYear, 12);
  const bsEnd: BsYmd = { year: bsYear, month: 12, day: lastMonthDays };
  const adStart = bsToAd(bsStart.year, bsStart.month, bsStart.day);
  const adEnd = bsToAd(bsEnd.year, bsEnd.month, bsEnd.day);
  const startUtc = nptMidnightToUtc({ year: adStart.year, month: adStart.month, day: adStart.day });
  const endNptStart = nptMidnightToUtc({ year: adEnd.year, month: adEnd.month, day: adEnd.day });
  const endUtc = new Date(endNptStart.getTime() + 86400000 - 1);
  return {
    kind: 'yearly',
    bsStart,
    bsEnd,
    adStart: { year: adStart.year, month: adStart.month, day: adStart.day },
    adEnd: { year: adEnd.year, month: adEnd.month, day: adEnd.day },
    startUtc,
    endUtc,
    bsYear,
    labelEn: `${bsYear} BS`,
    labelNe: `${bsYear} वि.सं.`,
  };
}

export function currentBsMonth(nowMs?: number): { year: number; month: number } {
  const t = getTodayNepal(nowMs !== undefined ? new Date(nowMs) : undefined);
  return { year: t.bs.year, month: t.bs.month };
}

export function isSupportedBsYear(bsYear: number): boolean {
  return Number.isInteger(bsYear) && bsYear >= BS_MIN_YEAR && bsYear <= BS_MAX_YEAR;
}

export { adToBsSafe, bsMonthName, pad2 };
