import type { BreadcrumbItem, FaqItem, PageSeoData } from '../seo';
import { getPublishedPosts, getPostBySlug } from './index';
import type { BlogPost } from './types';

function cleanBase(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

function buildBlogJsonLd(
  baseUrl: string,
  breadcrumbs: BreadcrumbItem[],
  faqs: FaqItem[],
  extraSchemas: Record<string, unknown>[] = [],
): Record<string, unknown>[] {
  const base = cleanBase(baseUrl);
  const schemas: Record<string, unknown>[] = [];
  if (breadcrumbs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: `${base}${b.path}`,
      })),
    });
  }
  if (faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }
  return [...schemas, ...extraSchemas];
}

function blogPostUrl(baseUrl: string, slug: string): string {
  return `${cleanBase(baseUrl)}/blog/${slug}`;
}

function postRobots(post: BlogPost, blogIndexingEnabled: boolean): 'index, follow' | 'noindex, follow' {
  if (!blogIndexingEnabled) return 'noindex, follow';
  if (post.noindex || post.draft) return 'noindex, follow';
  return 'index, follow';
}

function hasIndexablePublishedPost(blogIndexingEnabled: boolean, posts?: BlogPost[]): boolean {
  if (!blogIndexingEnabled) return false;
  const source = posts ? posts.filter((post) => !post.draft) : getPublishedPosts();
  return source.some((post) => !post.noindex);
}

export function getBlogIndexSeo(
  baseUrl: string,
  blogIndexingEnabled: boolean,
  posts?: BlogPost[],
): PageSeoData {
  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
  ];
  const title = 'MitiPatro Blog | Nepali Calendar, Festivals, and Culture';
  const description =
    'Articles and guides about the Nepali calendar, Bikram Sambat dates, festivals, and cultural observances from MitiPatro.';
  const indexable = hasIndexablePublishedPost(blogIndexingEnabled, posts);
  return {
    title,
    description,
    canonicalPath: '/blog',
    robots: indexable ? 'index, follow' : 'noindex, follow',
    isNotFound: false,
    h1: 'MitiPatro Blog',
    breadcrumbs,
    faqs: [],
    jsonLd: buildBlogJsonLd(baseUrl, breadcrumbs, [], [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        description,
        url: `${cleanBase(baseUrl)}/blog`,
        inLanguage: 'en',
        isPartOf: { '@type': 'WebSite', name: 'MitiPatro', url: cleanBase(baseUrl) },
      },
    ]),
  };
}

export function getBlogPostSeo(
  slug: string,
  baseUrl: string,
  blogIndexingEnabled: boolean,
  posts?: BlogPost[],
): PageSeoData | null {
  const post = posts ? posts.find((candidate) => candidate.slug === slug && !candidate.draft) : getPostBySlug(slug);
  if (!post || post.draft) return null;

  const canonicalPath = `/blog/${post.slug}`;
  const url = blogPostUrl(baseUrl, post.slug);
  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: post.title, path: canonicalPath },
  ];
  const inLanguage = post.language ?? 'en';
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    author: { '@type': 'Person', name: post.authorName },
    publisher: {
      '@type': 'Organization',
      name: 'MitiPatro',
      url: cleanBase(baseUrl),
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    inLanguage,
  };
  if (post.updatedAt) schema.dateModified = post.updatedAt;
  if (post.coverImage?.src) {
    schema.image = post.coverImage.src.startsWith('http')
      ? post.coverImage.src
      : `${cleanBase(baseUrl)}${post.coverImage.src.startsWith('/') ? '' : '/'}${post.coverImage.src}`;
  }

  return {
    title: `${post.title} | MitiPatro Blog`,
    description: post.description,
    canonicalPath,
    robots: postRobots(post, blogIndexingEnabled),
    isNotFound: false,
    h1: post.title,
    breadcrumbs,
    faqs: [],
    jsonLd: buildBlogJsonLd(baseUrl, breadcrumbs, [], [schema]),
  };
}

export function getBlogSitemapPaths(blogIndexingEnabled: boolean, posts?: BlogPost[]): string[] {
  if (!blogIndexingEnabled) return [];
  const source = posts ? posts.filter((post) => !post.draft) : getPublishedPosts();
  const indexablePosts = source.filter((post) => !post.noindex);
  if (indexablePosts.length === 0) return [];
  return ['/blog', ...indexablePosts.map((post) => `/blog/${post.slug}`)];
}
