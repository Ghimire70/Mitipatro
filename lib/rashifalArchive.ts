// lib/rashifalArchive.ts
import { BS_MIN_YEAR, BS_MAX_YEAR, isSupportedBsYear, monthlyPeriod, yearlyPeriod, dailyPeriod, type PeriodBounds } from './rashifalPeriod.js';
import { getTodayNepal, bsToAd } from './bsConverter.js';

export type ArchivePeriod = 'daily' | 'monthly' | 'yearly';

export interface ArchiveRange { minBsYear: number; maxBsYear: number; }

export function supportedArchiveRange(): ArchiveRange { return { minBsYear: BS_MIN_YEAR, maxBsYear: BS_MAX_YEAR }; }

export function isSupportedArchiveYear(bsYear: number): boolean { return isSupportedBsYear(bsYear); }

/** Computed facts can be recalculated; historical editorial forecasts are not implied. */
export function isArchivePeriodSupported(period: ArchivePeriod, bsYear: number, bsMonth?: number): boolean {
  if (!isSupportedBsYear(bsYear)) return false;
  if (period === 'monthly' && bsMonth !== undefined && (!Number.isInteger(bsMonth) || bsMonth < 1 || bsMonth > 12)) return false;
  try {
    if (period === 'monthly') { monthlyPeriod(bsYear, bsMonth ?? 1); }
    if (period === 'yearly') { yearlyPeriod(bsYear); }
    if (period === 'daily') { dailyPeriod(bsYear, bsMonth ?? 1, 1); }
    return true;
  } catch { return false; }
}

export function archivePeriodBounds(period: ArchivePeriod, bsYear: number, bsMonth?: number, bsDay?: number): PeriodBounds | null {
  try {
    if (period === 'yearly') return yearlyPeriod(bsYear);
    if (period === 'monthly') return monthlyPeriod(bsYear, bsMonth ?? 1);
    // daily returns single-day bounds
    return dailyPeriod(bsYear, bsMonth ?? 1, bsDay ?? 1);
  } catch { return null; }
}

export function currentSupportedBsYear(nowMs?: number): number {
  const t = getTodayNepal(nowMs !== undefined ? new Date(nowMs) : undefined).bs.year;
  return Math.max(BS_MIN_YEAR, Math.min(BS_MAX_YEAR, t));
}
