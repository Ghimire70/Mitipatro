import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { getSeoForRoute, generateSitemapPaths } from '../lib/seo.ts';
import { generateSitemapXml } from '../lib/sitemap.ts';
import { getBlogIndexSeo, getBlogPostSeo, getBlogSitemapPaths } from '../lib/blog/seo.ts';
import { render } from '../src/entry-server.tsx';
import { BlogPostPage } from '../src/pages/BlogPostPage.tsx';
import type { BlogPost } from '../lib/blog/types.ts';

const ORIGIN = 'https://mitipatro.nepsof.com';
const NOW = new Date('2026-12-04T00:00:00+05:45');

function makePost(overrides: Partial<BlogPost> = {}): BlogPost {
  return {
    slug: 'nepali-calendar-basics',
    title: 'Nepali Calendar Basics',
    description: 'A guide to Nepali calendar basics.',
    excerpt: 'Learn the basics.',
    publishedAt: '2026-01-10',
    updatedAt: '2026-01-15',
    authorName: 'MitiPatro Editorial',
    category: 'guides',
    language: 'en',
    content: [
      { type: 'heading', level: 2, text: 'What is BS?' },
      { type: 'paragraph', text: 'Bikram Sambat is the civil calendar of Nepal.' },
    ],
    ...overrides,
  };
}

test('blog index route returns noindex metadata by default', () => {
  const seo = getSeoForRoute('/blog', ORIGIN, NOW, false, false, false, false, false, true, 'en', false);
  assert.equal(seo.canonicalPath, '/blog');
  assert.equal(seo.robots, 'noindex, follow');
  assert.equal(seo.h1, 'MitiPatro Blog');
  assert.equal(seo.isNotFound, false);
});

test('blog index is noindex when flag enabled but registry is empty', () => {
  const seo = getSeoForRoute('/blog', ORIGIN, NOW, false, false, false, false, false, true, 'en', true);
  assert.equal(seo.robots, 'noindex, follow');
  assert.equal(seo.canonicalPath, '/blog');
  assert.equal(seo.isNotFound, false);
});

test('unknown blog slug returns genuine 404', () => {
  const seo = getSeoForRoute('/blog/does-not-exist', ORIGIN, NOW, false, false, false, false, false, true, 'en', true);
  assert.equal(seo.isNotFound, true);
  assert.equal(seo.robots, 'noindex, follow');
});

test('draft blog slug returns 404 and is not indexable', () => {
  const draft = makePost({ slug: 'draft-post', draft: true });
  const seo = getBlogPostSeo('draft-post', ORIGIN, true, [draft]);
  assert.equal(seo, null);
  const sitemapPaths = getBlogSitemapPaths(true, [draft]);
  assert.deepEqual(sitemapPaths, []);
});

test('published article metadata and BlogPosting JSON-LD are correct', () => {
  const post = makePost();
  const seo = getBlogPostSeo(post.slug, ORIGIN, true, [post]);
  assert.ok(seo);
  assert.equal(seo.canonicalPath, '/blog/nepali-calendar-basics');
  assert.equal(seo.robots, 'index, follow');
  assert.equal(seo.h1, post.title);
  assert.match(seo.title, /Nepali Calendar Basics/);
  const blogPosting = seo.jsonLd.find((s) => s['@type'] === 'BlogPosting');
  assert.ok(blogPosting);
  assert.equal(blogPosting.headline, post.title);
  assert.equal(blogPosting.datePublished, '2026-01-10');
  assert.equal(blogPosting.dateModified, '2026-01-15');
  assert.equal(blogPosting.inLanguage, 'en');
  assert.deepEqual(blogPosting.author, { '@type': 'Person', name: 'MitiPatro Editorial' });
  assert.deepEqual(blogPosting.publisher, { '@type': 'Organization', name: 'MitiPatro', url: ORIGIN });
  assert.equal(blogPosting.url, `${ORIGIN}/blog/nepali-calendar-basics`);
});

test('published article SSR rendering includes content from typed blocks', () => {
  const post = makePost();
  const html = renderToString(React.createElement(BlogPostPage, {
    slug: post.slug,
    onNavigate: () => undefined,
    post,
  }));
  assert.ok(html.includes('Nepali Calendar Basics'));
  assert.ok(html.includes('What is BS?'));
  assert.ok(html.includes('Bikram Sambat is the civil calendar of Nepal.'));
});

test('blog index SSR renders empty state when registry is empty', async () => {
  const html = await render('/blog', ORIGIN, NOW.getTime(), false, false, '', '', false, false, false, '', '', false, true, false);
  assert.ok(html.includes('Nepali calendar stories, guides, and context'));
  assert.ok(html.includes('No blog posts published yet'));
});

test('blog routes are excluded from sitemap when disabled', () => {
  const paths = generateSitemapPaths(false, false, false, false, true, false);
  assert.ok(!paths.includes('/blog'));
  assert.ok(!paths.some((p) => p.startsWith('/blog/')));
  const xml = generateSitemapXml(ORIGIN, NOW, false, false, false, false, true, false);
  assert.ok(!xml.includes('/blog'));
});

test('sitemap includes blog index and only published indexable posts when enabled', () => {
  const posts = [
    makePost({ slug: 'public-post', updatedAt: '2026-02-01' }),
    makePost({ slug: 'draft-post', draft: true }),
    makePost({ slug: 'noindex-post', noindex: true }),
  ];
  const paths = getBlogSitemapPaths(true, posts);
  assert.deepEqual(paths, ['/blog', '/blog/public-post']);
});

test('existing sitemap generation remains unchanged when blog is disabled', () => {
  const before = generateSitemapXml(ORIGIN, NOW, false, false, false, false, true);
  const after = generateSitemapXml(ORIGIN, NOW, false, false, false, false, true, false);
  assert.equal(after, before);
});

test('blog index noindex and excluded from sitemap when flag disabled even with published posts', () => {
  const posts = [makePost({ slug: 'public-post' })];
  const seo = getBlogIndexSeo(ORIGIN, false, posts);
  assert.equal(seo.robots, 'noindex, follow');
  assert.deepEqual(getBlogSitemapPaths(false, posts), []);
});

test('blog index noindex and excluded from sitemap when flag enabled with empty registry', () => {
  const seo = getBlogIndexSeo(ORIGIN, true, []);
  assert.equal(seo.robots, 'noindex, follow');
  assert.deepEqual(getBlogSitemapPaths(true, []), []);
});

test('blog index noindex and excluded from sitemap when flag enabled with only draft posts', () => {
  const posts = [makePost({ slug: 'draft-only', draft: true })];
  const seo = getBlogIndexSeo(ORIGIN, true, posts);
  assert.equal(seo.robots, 'noindex, follow');
  assert.deepEqual(getBlogSitemapPaths(true, posts), []);
});

test('blog index noindex and excluded from sitemap when flag enabled with only noindex posts', () => {
  const posts = [makePost({ slug: 'noindex-only', noindex: true })];
  const seo = getBlogIndexSeo(ORIGIN, true, posts);
  assert.equal(seo.robots, 'noindex, follow');
  assert.deepEqual(getBlogSitemapPaths(true, posts), []);
});

test('blog index indexable and sitemap includes blog and indexable posts when flag enabled with at least one indexable published post', () => {
  const posts = [
    makePost({ slug: 'public-post' }),
    makePost({ slug: 'draft-post', draft: true }),
    makePost({ slug: 'noindex-post', noindex: true }),
  ];
  const seo = getBlogIndexSeo(ORIGIN, true, posts);
  assert.equal(seo.robots, 'index, follow');
  assert.deepEqual(getBlogSitemapPaths(true, posts), ['/blog', '/blog/public-post']);
});

test('published article JSON-LD uses the approved author and keeps the MitiPatro organization as publisher', () => {
  const post = makePost({ slug: 'nepali-new-year-author-check', authorName: 'Utsav Ghimire', publishedAt: '2026-12-05' });
  const seo = getBlogPostSeo(post.slug, ORIGIN, true, [post]);
  assert.ok(seo);
  const blogPosting = seo.jsonLd.find((s) => s['@type'] === 'BlogPosting');
  assert.ok(blogPosting);
  assert.deepEqual(blogPosting.author, { '@type': 'Person', name: 'Utsav Ghimire' });
  assert.deepEqual(blogPosting.publisher, { '@type': 'Organization', name: 'MitiPatro', url: ORIGIN });
});
