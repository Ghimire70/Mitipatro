import test from 'node:test';
import assert from 'node:assert/strict';
import { isBlogIndexingEnabled } from '../lib/siteConfig.ts';
import {
  getAllPosts,
  getBlogCategories,
  getPostBySlug,
  getPublishedPosts,
  getRelatedPosts,
  validateBlogPosts,
  type BlogPost,
} from '../lib/blog/index.ts';

function makePost(overrides: Partial<BlogPost> = {}): BlogPost {
  return {
    slug: 'sample-post',
    title: 'Sample Post',
    description: 'Sample description',
    excerpt: 'Sample excerpt',
    publishedAt: '2026-01-01',
    authorName: 'MitiPatro Editorial',
    category: 'guides',
    content: [{ type: 'paragraph', text: 'Hello world.' }],
    ...overrides,
  };
}

test('blog indexing flag defaults to false and enables only when explicitly true', () => {
  assert.equal(isBlogIndexingEnabled({}), false);
  assert.equal(isBlogIndexingEnabled({ BLOG_INDEXING_ENABLED: undefined }), false);
  assert.equal(isBlogIndexingEnabled({ BLOG_INDEXING_ENABLED: '' }), false);
  assert.equal(isBlogIndexingEnabled({ BLOG_INDEXING_ENABLED: 'false' }), false);
  assert.equal(isBlogIndexingEnabled({ BLOG_INDEXING_ENABLED: '0' }), false);
  assert.equal(isBlogIndexingEnabled({ BLOG_INDEXING_ENABLED: 'true' }), true);
  assert.equal(isBlogIndexingEnabled({ BLOG_INDEXING_ENABLED: ' TRUE ' }), true);
});

test('blog registry helpers work with the current production registry', () => {
  const all = getAllPosts();
  assert.equal(all.length, 5);
  assert.deepEqual(
    all.map((post) => post.slug).sort(),
    ['bs-ad-conversion-guide', 'dashain-festival-guide', 'nepali-months', 'nepali-new-year', 'tihar-festival-guide'],
  );
  assert.deepEqual(getPublishedPosts(), []);
  assert.equal(getPostBySlug('nepali-new-year'), undefined);
  assert.equal(getPostBySlug('nepali-months'), undefined);
  assert.equal(getPostBySlug('bs-ad-conversion-guide'), undefined);
  assert.equal(getPostBySlug('dashain-festival-guide'), undefined);
  assert.equal(getPostBySlug('tihar-festival-guide'), undefined);
  assert.deepEqual(getRelatedPosts('missing'), []);
  assert.deepEqual(getBlogCategories(), []);
});

test('validateBlogPosts accepts a valid post', () => {
  const issues = validateBlogPosts([makePost()]);
  assert.deepEqual(issues, []);
});

test('validateBlogPosts catches duplicate slugs and invalid slug format', () => {
  const issues = validateBlogPosts([
    makePost({ slug: 'Bad Slug' }),
    makePost({ slug: 'dup-post' }),
    makePost({ slug: 'dup-post', title: 'Another' }),
  ]);
  assert.ok(issues.some((i) => i.field === 'slug' && i.message.includes('kebab-case')));
  assert.ok(issues.some((i) => i.field === 'slug' && i.message.includes('Duplicate slug')));
});

test('validateBlogPosts catches missing required fields, invalid dates, and cover image alt', () => {
  const issues = validateBlogPosts([
    makePost({
      title: '',
      description: '',
      excerpt: '',
      authorName: '',
      publishedAt: '2026-13-01',
      updatedAt: 'bad-date',
      coverImage: { src: '/img.jpg', alt: '', width: 1200, height: 630 },
      category: 'invalid' as any,
      content: [],
    }),
  ]);
  assert.ok(issues.some((i) => i.field === 'title'));
  assert.ok(issues.some((i) => i.field === 'description'));
  assert.ok(issues.some((i) => i.field === 'excerpt'));
  assert.ok(issues.some((i) => i.field === 'authorName'));
  assert.ok(issues.some((i) => i.field === 'publishedAt'));
  assert.ok(issues.some((i) => i.field === 'updatedAt'));
  assert.ok(issues.some((i) => i.field === 'coverImage.alt'));
  assert.ok(issues.some((i) => i.field === 'category'));
  assert.ok(issues.some((i) => i.field === 'content'));
});

test('validateBlogPosts catches invalid related post references', () => {
  const issues = validateBlogPosts([
    makePost({ slug: 'a', relatedSlugs: ['missing', 'a'] }),
  ]);
  assert.ok(issues.some((i) => i.field === 'relatedSlugs' && i.message.includes('Related post not found')));
  assert.ok(issues.some((i) => i.field === 'relatedSlugs' && i.message.includes('itself')));
});

test('draft posts are excluded from published results and related lookups', () => {
  const posts: BlogPost[] = [
    makePost({ slug: 'published', relatedSlugs: ['draft-post'] }),
    makePost({ slug: 'draft-post', draft: true, title: 'Draft' }),
  ];
  assert.equal(getAllPosts(posts).length, 2);
  assert.deepEqual(getPublishedPosts(posts).map((p) => p.slug), ['published']);
  assert.equal(getPostBySlug('draft-post', posts), undefined);
  assert.deepEqual(getRelatedPosts('published', posts), []);
  assert.deepEqual(getBlogCategories(posts), ['guides']);
});

test('related post lookup returns published related posts in reference order', () => {
  const posts: BlogPost[] = [
    makePost({ slug: 'main', relatedSlugs: ['second', 'first'] }),
    makePost({ slug: 'first', title: 'First' }),
    makePost({ slug: 'second', title: 'Second', category: 'calendar' }),
  ];
  assert.deepEqual(getRelatedPosts('main', posts).map((p) => p.slug), ['second', 'first']);
  assert.deepEqual(getBlogCategories(posts), ['calendar', 'guides']);
});
