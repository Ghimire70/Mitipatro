// lib/rashifalEventFormat.ts
import { adToBs } from './bsConverter.js';

export interface RashifalDatePair {
  adDate: string; // YYYY-MM-DD (Nepal day for transition; use kathmanduDisplay for time)
  bsDate: string; // YYYY-MM-DD BS
  kathmanduDisplay?: string;
}

function nptDateStrings(utcIso: string, kathmanduDisplay?: string): { adDate: string; bsDate: string; kathmanduDisplay?: string } {
  // kathmanduDisplay from existing modules is authoritative NPT for display.
  let ad = kathmanduDisplay?.slice(0, 10);
  if (!ad) {
    const ms = new Date(utcIso).getTime() + (5 * 3600 + 45 * 60) * 1000;
    const d = new Date(ms);
    ad = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  }
  const [y, m, day] = ad.split('-').map(Number);
  let bsDate = ad;
  try {
    const bs = adToBs({ year: y, month: m, day });
    bsDate = `${bs.year}-${String(bs.month).padStart(2, '0')}-${String(bs.day).padStart(2, '0')}`;
  } catch { /* unsupported outside BS range; keep AD */ }
  return { adDate: ad, bsDate, kathmanduDisplay };
}

export function formatTransitionDate(utcIso: string, kathmanduDisplay?: string): RashifalDatePair {
  const { adDate, bsDate, kathmanduDisplay: k } = nptDateStrings(utcIso, kathmanduDisplay);
  return { adDate, bsDate, kathmanduDisplay: k };
}
