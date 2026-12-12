const DEFAULT_SITE_URL = 'http://localhost:3000';

function isLocalHost(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return (
    normalized === 'localhost' ||
    normalized.endsWith('.localhost') ||
    normalized === '127.0.0.1' ||
    normalized === '[::1]' ||
    normalized.endsWith('.vercel.app') ||
    /^\d{1,3}(?:\.\d{1,3}){3}$/.test(normalized)
  );
}

function getDefaultSiteUrl(env: NodeJS.ProcessEnv): string {
  const explicit = env.SITE_URL?.trim();
  if (explicit) return explicit;

  // On Vercel production, prefer the configured production domain over localhost.
  // SITE_URL should still be set explicitly; this prevents localhost leaking into metadata.
  if (env.VERCEL_ENV === 'production') {
    const vercelProdUrl = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
    if (vercelProdUrl) {
      return vercelProdUrl.startsWith('http://') || vercelProdUrl.startsWith('https://')
        ? vercelProdUrl
        : `https://${vercelProdUrl}`;
    }
  }

  return DEFAULT_SITE_URL;
}

export function getSiteUrl(
  env: NodeJS.ProcessEnv = process.env,
  production = env.NODE_ENV === 'production' || env.VERCEL_ENV === 'production',
): string {
  const rawSiteUrl = getDefaultSiteUrl(env);
  const siteUrl = new URL(rawSiteUrl);
  if (siteUrl.protocol !== 'http:' && siteUrl.protocol !== 'https:') {
    throw new Error('SITE_URL must use http or https.');
  }
  if (siteUrl.pathname !== '/' || siteUrl.search || siteUrl.hash || siteUrl.username || siteUrl.password) {
    throw new Error('SITE_URL must be an origin without a path, query, or credentials.');
  }
  if (production) siteUrl.protocol = 'https:';
  if (!isLocalHost(siteUrl.hostname) && siteUrl.hostname.toLowerCase().startsWith('www.')) {
    siteUrl.hostname = siteUrl.hostname.slice(4);
  }
  return siteUrl.origin.replace(/\/+$/, '');
}

export function getCanonicalHostRedirect(
  requestHost: string,
  requestProtocol: string,
  requestUrl: string,
  siteUrl: string,
  production: boolean,
): string | null {
  const canonicalUrl = new URL(siteUrl);
  if (canonicalUrl.protocol !== 'https:' || isLocalHost(canonicalUrl.hostname) || !production) {
    return null;
  }

  // Never redirect local development/preview requests to the hosted domain,
  // even when SITE_URL points at production.
  const rawHost = (requestHost || '').trim().toLowerCase();
  const bracketedIpv6 = rawHost.match(/^\[([^\]]+)\](?::\d+)?$/);
  const requestedHostname = bracketedIpv6
    ? bracketedIpv6[1]
    : rawHost.includes('::')
      ? rawHost
      : rawHost.split(':')[0];
  if (
    requestedHostname === 'localhost' ||
    requestedHostname === '127.0.0.1' ||
    requestedHostname === '::1' ||
    requestedHostname === '0.0.0.0' ||
    requestedHostname.endsWith('.localhost')
  ) {
    return null;
  }

  const requestedHost = requestHost.toLowerCase();
  const canonicalHost = canonicalUrl.host.toLowerCase();
  if (requestedHost === canonicalHost && requestProtocol.toLowerCase() === 'https') {
    return null;
  }

  const path = requestUrl.startsWith('/') && !requestUrl.startsWith('//')
    ? requestUrl
    : `/${requestUrl.replace(/^\/+/, '')}`;
  return new URL(path, canonicalUrl).toString();
}

export function isNoindexSiteEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  const value = env.NOINDEX_SITE;
  if (value !== undefined && value.trim() !== '') {
    return value.trim().toLowerCase() !== 'false';
  }
  // Default safe: noindex for local/preview/dev unless explicitly configured.
  // Production deployments should set NOINDEX_SITE=false explicitly; as a guard,
  // Vercel production defaults to indexable to avoid accidentally blocking the live site.
  if (env.VERCEL_ENV === 'production') return false;
  return true;
}

export function isConverterToolsIndexingEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.CONVERTER_TOOLS_INDEXING_ENABLED?.trim().toLowerCase() === 'true';
}

export function isRashifalIndexingEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  const raw = env.RASHIFAL_INDEXING_ENABLED;
  if (raw === undefined) return true;
  const value = raw.trim();
  if (value.length === 0) return true;
  // Rashifal is published by default. Opt out with RASHIFAL_INDEXING_ENABLED=false|0|off|no.
  return !['false', '0', 'off', 'no'].includes(value.toLowerCase());
}

export function isPanchangIndexingEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.PANCHANG_INDEXING_ENABLED?.trim().toLowerCase() === 'true';
}

export function isJyotishIndexingEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.JYOTISH_INDEXING_ENABLED?.trim().toLowerCase() === 'true';
}

export function isNepaliCalendarGuideIndexingEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  const raw = env.NEPALI_CALENDAR_GUIDE_INDEXING_ENABLED;
  if (raw === undefined) return true;
  const value = raw.trim();
  if (value.length === 0) return true;
  return !['false', '0', 'off', 'no'].includes(value.toLowerCase());
}

export function isBlogIndexingEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.BLOG_INDEXING_ENABLED?.trim().toLowerCase() === 'true';
}

export function getAdSettings(env: NodeJS.ProcessEnv = process.env): {
  enabled: boolean;
  clientId: string;
} {
  const clientId = env.ADSENSE_CLIENT_ID?.trim() || '';
  return {
    enabled: env.ADS_ENABLED?.trim().toLowerCase() === 'true' && clientId.length > 0,
    clientId,
  };
}

export function getAdSenseSlotId(
  variant: 'leaderboard' | 'rectangle',
  env: NodeJS.ProcessEnv = process.env,
): string {
  const key = variant === 'leaderboard' ? 'ADSENSE_SLOT_LEADERBOARD' : 'ADSENSE_SLOT_RECTANGLE';
  return env[key]?.trim() || '';
}

export function getAdSenseConfig(env: NodeJS.ProcessEnv = process.env): {
  enabled: boolean;
  clientId: string;
  slotLeaderboard: string;
  slotRectangle: string;
} {
  const adSettings = getAdSettings(env);
  return {
    enabled: adSettings.enabled,
    clientId: adSettings.clientId,
    slotLeaderboard: getAdSenseSlotId('leaderboard', env),
    slotRectangle: getAdSenseSlotId('rectangle', env),
  };
}

export function getAdSenseHeadTags(adsenseClientId: string): string {
  const clientId = adsenseClientId?.trim();
  if (!clientId) return '';
  const escaped = clientId
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  return `
    <meta name="google-adsense-account" content="${escaped}" />
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${escaped}" crossorigin="anonymous"></script>
  `;
}

export function getGoogleSiteVerificationTag(pathname: string, value?: string): string {
  const token = value?.trim();
  if (pathname !== '/' || !token) return '';
  const escapedToken = token
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  return `<meta name="google-site-verification" content="${escapedToken}" />`;
}

export function generateRobotsTxt(
  siteUrl = getSiteUrl(),
  noindexSite = isNoindexSiteEnabled(),
): string {
  const rules = noindexSite ? 'Disallow: /' : 'Allow: /';
  return `User-agent: *\n${rules}\n\nSitemap: ${buildCanonicalUrl('/sitemap.xml', siteUrl)}\n`;
}

export function buildCanonicalUrl(path: string, siteUrl = getSiteUrl()): string {
  return `${siteUrl.replace(/\/+$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
}
