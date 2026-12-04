import { GeoMoonState } from 'astronomy-engine';
import { getAyanamsha, J2000_JD, DAYS_PER_JULIAN_CENTURY, type AyanamshaMode } from '../astronomy/ayanamsha.js';
import { wrap360 } from '../astronomy/sidereal.js';

export type LunarNodeConvention = 'mean' | 'true';

export const MEAN_NODE_J2000_DEG = 125.04452;
export const MEAN_NODE_RATE_DEG_PER_CENTURY = -1934.136261;

const RASHI_NAMES = ['mesha','vrisha','mithun','karkat','simha','kanya','tula','vrischik','dhanu','makar','kumbha','meen'] as const;
const OBLIQUITY_J2000_RAD = (23.439291111 * Math.PI) / 180;

export interface LunarNodePosition {
  node: 'rahu' | 'ketu';
  convention: LunarNodeConvention;
  rahuTropicalDegrees: number;
  rahuSiderealDegrees: number;
  ketuSiderealDegrees: number;
  siderealLongitudeDegrees: number;
  rashiIndex: number;
  rashiName: string;
  ayanamshaDegrees: number;
}

function rashiIndexFromLongitude(lon: number): number { return Math.floor(wrap360(lon) / 30); }

function meanRahuTropical(instant: Date): number {
  const jd = instant.getTime() / 86400000 + 2440587.5;
  const tCenturies = (jd - J2000_JD) / DAYS_PER_JULIAN_CENTURY;
  return wrap360(MEAN_NODE_J2000_DEG + MEAN_NODE_RATE_DEG_PER_CENTURY * tCenturies);
}

function trueRahuTropical(instant: Date): number {
  // Osculating ascending node from Moon state vector (J2000 equatorial) via astronomy-engine.
  const s = GeoMoonState(instant);
  // Convert position and velocity to J2000 ecliptic.
  const cosE = Math.cos(OBLIQUITY_J2000_RAD);
  const sinE = Math.sin(OBLIQUITY_J2000_RAD);
  const rx = s.x, ry = s.y * cosE + s.z * sinE, rz = -s.y * sinE + s.z * cosE;
  const vx = s.vx, vy = s.vy * cosE + s.vz * sinE, vz = -s.vy * sinE + s.vz * cosE;
  // Angular momentum h = r x v
  const hx = ry * vz - rz * vy;
  const hy = rz * vx - rx * vz;
  // Ascending node vector in ecliptic: k x h = (-hy, hx, 0)
  const nodeLon = Math.atan2(hx, -hy) * 180 / Math.PI;
  return wrap360(nodeLon);
}

export function getLunarNodePosition(
  mode: AyanamshaMode,
  instant: Date,
  convention: LunarNodeConvention = 'mean',
  node: 'rahu' | 'ketu' = 'rahu',
): LunarNodePosition {
  const rahuTropical = convention === 'true' ? trueRahuTropical(instant) : meanRahuTropical(instant);
  const aya = getAyanamsha(mode, instant);
  const rahuSidereal = wrap360(rahuTropical - aya.trueDegrees);
  const ketuSidereal = wrap360(rahuSidereal + 180);
  const siderealLongitudeDegrees = node === 'rahu' ? rahuSidereal : ketuSidereal;
  const rashiIndex = rashiIndexFromLongitude(siderealLongitudeDegrees);
  return {
    node,
    convention,
    rahuTropicalDegrees: rahuTropical,
    rahuSiderealDegrees: rahuSidereal,
    ketuSiderealDegrees: ketuSidereal,
    siderealLongitudeDegrees,
    rashiIndex,
    rashiName: RASHI_NAMES[rashiIndex],
    ayanamshaDegrees: aya.trueDegrees,
  };
}
