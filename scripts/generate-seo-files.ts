import 'dotenv/config';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { generateSitemapXml } from '../lib/sitemap.js';
import {
  getSiteUrl,
  generateRobotsTxt,
  isNoindexSiteEnabled,
  isConverterToolsIndexingEnabled,
  isRashifalIndexingEnabled,
  isPanchangIndexingEnabled,
  isJyotishIndexingEnabled,
  isNepaliCalendarGuideIndexingEnabled,
  isBlogIndexingEnabled,
} from '../lib/siteConfig.js';

const publicDir = path.resolve(process.cwd(), 'public');
mkdirSync(publicDir, { recursive: true });

const siteUrl = getSiteUrl();
const noindexSite = isNoindexSiteEnabled();
const converterToolsIndexingEnabled = isConverterToolsIndexingEnabled();
const rashifalIndexingEnabled = isRashifalIndexingEnabled();
const panchangIndexingEnabled = isPanchangIndexingEnabled();
const jyotishIndexingEnabled = isJyotishIndexingEnabled();
const nepaliCalendarGuideIndexingEnabled = isNepaliCalendarGuideIndexingEnabled();
const blogIndexingEnabled = isBlogIndexingEnabled();

if (!process.env.SITE_URL?.trim()) {
  console.warn(`[seo] SITE_URL not set; falling back to ${siteUrl}. Set SITE_URL to the canonical production origin before production builds.`);
}

const sitemapXml = generateSitemapXml(
  siteUrl,
  new Date(),
  converterToolsIndexingEnabled,
  rashifalIndexingEnabled,
  panchangIndexingEnabled,
  jyotishIndexingEnabled,
  nepaliCalendarGuideIndexingEnabled,
  blogIndexingEnabled,
);

const robotsTxt = generateRobotsTxt(siteUrl, noindexSite);

writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');

console.log(`[seo] Generated public/sitemap.xml and public/robots.txt for ${siteUrl}`);
console.log(`[seo] noindexSite=${noindexSite} rashifal=${rashifalIndexingEnabled} panchang=${panchangIndexingEnabled} jyotish=${jyotishIndexingEnabled} guide=${nepaliCalendarGuideIndexingEnabled} converterTools=${converterToolsIndexingEnabled} blog=${blogIndexingEnabled}`);
