// lib/rashifalRoute.ts
import { getRashiById, RASHIS } from './rashifal.js';
import type { RashiId } from './rashifal.js';
import { isSupportedBsYear } from './rashifalPeriod.js';

export type RashifalPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RashifalRouteParams {
  period: RashifalPeriod;
  rashiId?: RashiId;
  bsYear?: number;
  bsMonth?: number;
  bsDay?: number;
}

function rashi(id?: string): RashiId | undefined {
  if (!id) return undefined;
  const m = getRashiById(id);
  return m?.id;
}

/** Parse Rashifal routes without breaking legacy ones. */
export function parseRashifalRoute(pathname: string): RashifalRouteParams {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/rashifal' || clean === '/rashifal/daily') return { period: 'daily' };
  if (clean === '/rashifal/weekly') return { period: 'weekly' };
  if (clean === '/rashifal/monthly') return { period: 'monthly' };
  if (clean === '/rashifal/yearly') return { period: 'yearly' };

  // monthly deep: /rashifal/monthly/:bsYear/:bsMonth/:rashi
  let m = /^\/rashifal\/monthly\/(\d{4})\/(\d{1,2})\/([a-z]+)$/i.exec(clean);
  if (m && isSupportedBsYear(Number(m[1]))) {
    const month = Number(m[2]); const r = rashi(m[3]);
    if (month >= 1 && month <= 12 && r) return { period: 'monthly', bsYear: Number(m[1]), bsMonth: month, rashiId: r };
  }
  // yearly deep: /rashifal/yearly/:bsYear/:rashi
  m = /^\/rashifal\/yearly\/(\d{4})\/([a-z]+)$/i.exec(clean);
  if (m && isSupportedBsYear(Number(m[1]))) {
    const r = rashi(m[2]); if (r) return { period: 'yearly', bsYear: Number(m[1]), rashiId: r };
  }
  // yearly year only
  m = /^\/rashifal\/yearly\/(\d{4})$/i.exec(clean);
  if (m && isSupportedBsYear(Number(m[1]))) return { period: 'yearly', bsYear: Number(m[1]) };

  // period + rashi legacy/new
  m = /^\/rashifal\/(daily|weekly|monthly|yearly)\/([a-z]+)$/i.exec(clean);
  if (m) {
    const period = m[1].toLowerCase() as RashifalPeriod; const r = rashi(m[2]);
    if (r) return { period, rashiId: r };
  }
  // legacy daily rashi
  m = /^\/rashifal\/([a-z]+)$/i.exec(clean);
  if (m) { const r = rashi(m[1]); if (r) return { period: 'daily', rashiId: r }; }
  return { period: 'daily' };
}

export function rashiPath(period: RashifalPeriod, rashiId?: RashiId, bsYear?: number, bsMonth?: number): string {
  const base = `/rashifal/${period}`;
  if (period === 'monthly' && bsYear && bsMonth && rashiId) return `${base}/${bsYear}/${bsMonth}/${rashiId}`;
  if (period === 'yearly' && bsYear && rashiId) return `${base}/${bsYear}/${rashiId}`;
  if (rashiId) return `${base}/${rashiId}`;
  return base;
}

export const ALL_RASHIS = RASHIS;
