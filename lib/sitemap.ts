import { generateSitemapPaths } from './seo';
import { buildCanonicalUrl, getSiteUrl } from './siteConfig';
import { getPublishedPosts } from './blog/index';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateSitemapXml(
  siteUrl = getSiteUrl(),
  now = new Date(),
  converterToolsIndexingEnabled = false,
  rashifalIndexingEnabled = false,
  panchangIndexingEnabled = false,
  jyotishIndexingEnabled = false,
  nepaliCalendarGuideIndexingEnabled = true,
  blogIndexingEnabled = false,
): string {
  const todayIso = now.toISOString().split('T')[0];
  const blogLastmodByPath = new Map<string, string>();
  if (blogIndexingEnabled) {
    for (const post of getPublishedPosts()) {
      if (post.noindex) continue;
      blogLastmodByPath.set(`/blog/${post.slug}`, post.updatedAt ?? post.publishedAt);
    }
  }
  const urls = generateSitemapPaths(
    converterToolsIndexingEnabled,
    rashifalIndexingEnabled,
    panchangIndexingEnabled,
    jyotishIndexingEnabled,
    nepaliCalendarGuideIndexingEnabled,
    blogIndexingEnabled,
  )
    .map((route) => {
      const priority =
        route === '/'
          ? '1.0'
          : route === '/aaja-ko-miti' || route === '/date-converter' || route === '/print-nepali-calendar' || route === '/blog'
            ? '0.9'
            : '0.8';
      const changefreq =
        route === '/' || route === '/aaja-ko-miti' || route === '/print-nepali-calendar' ? 'daily' : 'monthly';
      const lastmod = blogLastmodByPath.get(route) ?? todayIso;
      return `  <url>\n    <loc>${escapeXml(buildCanonicalUrl(route, siteUrl))}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
