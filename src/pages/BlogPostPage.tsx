import React, { useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Clock3, Link2, Share2 } from 'lucide-react';
import { getPostBySlug, getRelatedPosts } from '../../lib/blog/index';
import type { BlogContentBlock, BlogPost } from '../../lib/blog/types';

interface BlogPostPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  post?: BlogPost;
}

type HeadingItem = { id: string; text: string; level: 2 | 3 | 4 };

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section';
}

function estimateReadingTime(post: BlogPost): number {
  if (post.readingTimeMinutes && post.readingTimeMinutes > 0) return post.readingTimeMinutes;
  const text = post.content
    .map((block) => {
      if (block.type === 'heading' || block.type === 'paragraph' || block.type === 'blockquote') return block.text;
      if (block.type === 'unordered-list' || block.type === 'ordered-list') return block.items.join(' ');
      if (block.type === 'image') return `${block.alt} ${block.caption ?? ''}`;
      return '';
    })
    .join(' ');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

function buildHeadingIds(post: BlogPost): HeadingItem[] {
  const counts = new Map<string, number>();
  return post.content
    .filter((block): block is Extract<BlogContentBlock, { type: 'heading' }> => block.type === 'heading')
    .map((block) => {
      const base = slugifyHeading(block.text);
      const count = counts.get(base) ?? 0;
      counts.set(base, count + 1);
      return { id: count === 0 ? base : `${base}-${count + 1}`, text: block.text, level: block.level };
    });
}

function renderBlock(block: BlogContentBlock, index: number, headingId?: string) {
  switch (block.type) {
    case 'heading': {
      const common = 'scroll-mt-24 font-display font-semibold text-[#241D1B]';
      if (block.level === 2) return <h2 key={index} id={headingId} className={`mt-10 text-2xl sm:text-[1.75rem] ${common}`}>{block.text}</h2>;
      if (block.level === 3) return <h3 key={index} id={headingId} className={`mt-8 text-xl sm:text-2xl ${common}`}>{block.text}</h3>;
      return <h4 key={index} id={headingId} className={`mt-6 text-lg sm:text-xl ${common}`}>{block.text}</h4>;
    }
    case 'paragraph':
      return <p key={index} className="mt-4 text-base leading-8 text-[#514541]">{block.text}</p>;
    case 'unordered-list':
      return (
        <ul key={index} className="mt-4 list-disc space-y-2 pl-6 text-base leading-7 text-[#514541]">
          {block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
        </ul>
      );
    case 'ordered-list':
      return (
        <ol key={index} className="mt-4 list-decimal space-y-2 pl-6 text-base leading-7 text-[#514541]">
          {block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
        </ol>
      );
    case 'blockquote':
      return (
        <blockquote key={index} className="mt-6 rounded-r-xl border-l-4 border-[#A52D25]/35 bg-[#FBF7F3] px-5 py-4 text-base italic leading-7 text-[#514541]">
          {block.text}
        </blockquote>
      );
    case 'image':
      return (
        <figure key={index} className="mt-8">
          <img
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            className="w-full h-auto rounded-2xl border border-[#E9DED7] bg-[#F8F3ED]"
            loading="lazy"
          />
          {block.caption && <figcaption className="mt-2 text-sm leading-relaxed text-[#82756F]">{block.caption}</figcaption>}
        </figure>
      );
    default:
      return null;
  }
}

export const BlogPostPage: React.FC<BlogPostPageProps> = ({ slug, onNavigate, post: postOverride }) => {
  const post = postOverride ?? getPostBySlug(slug);
  const [copied, setCopied] = useState(false);
  const headings = useMemo(() => (post ? buildHeadingIds(post) : []), [post]);
  const showToc = headings.length >= 3;
  const relatedPosts = useMemo(() => (post ? getRelatedPosts(post.slug) : []), [post]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  const handleShare = async () => {
    if (!post) return;
    const url = typeof window !== 'undefined' ? window.location.href : `/blog/${post.slug}`;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({ title: post.title, text: post.description, url });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // User cancelled share or clipboard unavailable; no-op.
    }
  };

  if (!post) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#82756F]">Page Not Found</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#241D1B]">This blog post is not available</h1>
        <p className="mt-3 text-sm text-[#514541]">The requested blog post could not be found.</p>
        <a href="/blog" onClick={(e) => handleLink(e, '/blog')} className="mt-6 inline-flex button-primary rounded-md px-4 py-2 text-sm font-semibold">
          Go to Blog
        </a>
      </div>
    );
  }

  let headingIndex = 0;
  const readingTime = estimateReadingTime(post);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-[#82756F]">
        <a href="/" onClick={(e) => handleLink(e, '/')} className="hover:text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">Home</a>
        <span className="mx-2" aria-hidden="true">/</span>
        <a href="/blog" onClick={(e) => handleLink(e, '/blog')} className="hover:text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">Blog</a>
        <span className="mx-2" aria-hidden="true">/</span>
        <span className="text-[#241D1B]">{post.title}</span>
      </nav>

      <article className="mx-auto mt-6 max-w-4xl">
        <header className="rounded-2xl border border-[#E9DED7] bg-white p-6 sm:p-8 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A52D25]">{post.category}</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#241D1B] sm:text-4xl lg:text-5xl">{post.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-[#514541] sm:text-lg">{post.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#82756F]">
            {post.authorName && <span>By {post.authorName}</span>}
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" aria-hidden="true" /><time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time></span>
            {post.updatedAt && <span>Updated <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time></span>}
            <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" aria-hidden="true" />{readingTime} min read</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#E9DED7] bg-[#FBF7F3] px-4 py-2 text-sm font-semibold text-[#241D1B] hover:bg-[#F5EBE5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25]"
            >
              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? <Share2 className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
              {copied ? 'Link copied' : 'Share article'}
            </button>
          </div>
          {post.coverImage?.src && (
            <figure className="mt-6 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 overflow-hidden rounded-b-2xl border-t border-[#E9DED7]">
              <img
                src={post.coverImage.src}
                alt={post.coverImage.alt}
                width={post.coverImage.width}
                height={post.coverImage.height}
                className="w-full h-auto max-h-[480px] object-cover bg-[#F8F3ED]"
              />
            </figure>
          )}
        </header>

        <div className={`mt-8 ${showToc ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-10' : ''}`}>
          <div className="min-w-0">
            {showToc && (
              <nav aria-labelledby="article-toc-heading" className="mb-8 rounded-xl border border-[#E9DED7] bg-[#FBF7F3] p-5 lg:hidden">
                <h2 id="article-toc-heading" className="text-sm font-semibold uppercase tracking-[0.12em] text-[#82756F]">On this page</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {headings.map((heading) => (
                    <li key={heading.id} className={heading.level === 3 ? 'pl-3' : heading.level === 4 ? 'pl-5' : ''}>
                      <a href={`#${heading.id}`} className="text-[#514541] hover:text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <div className="rounded-2xl border border-[#E9DED7] bg-white p-6 sm:p-8 shadow-xs">
              {post.content.map((block, index) => {
                if (block.type === 'heading') {
                  const id = headings[headingIndex]?.id;
                  headingIndex += 1;
                  return renderBlock(block, index, id);
                }
                return renderBlock(block, index);
              })}
            </div>
          </div>

          {showToc && (
            <aside className="hidden lg:block">
              <nav aria-labelledby="article-toc-desktop" className="sticky top-24 rounded-xl border border-[#E9DED7] bg-white p-5 shadow-xs">
                <h2 id="article-toc-desktop" className="text-sm font-semibold uppercase tracking-[0.12em] text-[#82756F]">On this page</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {headings.map((heading) => (
                    <li key={heading.id} className={heading.level === 3 ? 'pl-3' : heading.level === 4 ? 'pl-5' : ''}>
                      <a href={`#${heading.id}`} className="text-[#514541] hover:text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}
        </div>

        {relatedPosts.length > 0 && (
          <section aria-labelledby="related-posts-heading" className="mt-10">
            <h2 id="related-posts-heading" className="font-display text-2xl font-semibold text-[#241D1B]">Related articles</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {relatedPosts.map((related) => (
                <article key={related.slug} className="rounded-xl border border-[#E9DED7] bg-white p-5 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A52D25]">{related.category}</p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#241D1B]">
                    <a href={`/blog/${related.slug}`} onClick={(e) => handleLink(e, `/blog/${related.slug}`)} className="hover:text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">
                      {related.title}
                    </a>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#514541]">{related.excerpt}</p>
                  <a href={`/blog/${related.slug}`} onClick={(e) => handleLink(e, `/blog/${related.slug}`)} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">
                    Read article <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="related-tools-heading" className="mt-10 rounded-2xl border border-[#E9DED7] bg-[#FBF7F3] p-6 sm:p-8">
          <h2 id="related-tools-heading" className="font-display text-2xl font-semibold text-[#241D1B]">Explore related MitiPatro tools</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#514541]">Use these calendar tools and guides alongside the article.</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold">
            <a href="/nepali-calendar-guide" onClick={(e) => handleLink(e, '/nepali-calendar-guide')} className="text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">Nepali Calendar Guide</a>
            <a href="/aaja-ko-miti" onClick={(e) => handleLink(e, '/aaja-ko-miti')} className="text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">Today's Nepali Date</a>
            <a href="/date-converter" onClick={(e) => handleLink(e, '/date-converter')} className="text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">BS to AD Date Converter</a>
            <a href="/calendar/2083" onClick={(e) => handleLink(e, '/calendar/2083')} className="text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">Nepali Calendar 2083</a>
            <a href="/holidays/2083" onClick={(e) => handleLink(e, '/holidays/2083')} className="text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">Holidays 2083 BS</a>
            <a href="/festivals/2083" onClick={(e) => handleLink(e, '/festivals/2083')} className="text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">Festivals 2083 BS</a>
            <a href="/bs-date-difference" onClick={(e) => handleLink(e, '/bs-date-difference')} className="text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">BS Date Difference Calculator</a>
            <a href="/bs-age-calculator" onClick={(e) => handleLink(e, '/bs-age-calculator')} className="text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">BS Age Calculator</a>
            <a href="/panchang" onClick={(e) => handleLink(e, '/panchang')} className="text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">Panchang</a>
            <a href="/print-nepali-calendar" onClick={(e) => handleLink(e, '/print-nepali-calendar')} className="text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">Print Nepali Calendar</a>
          </div>
        </section>
      </article>
    </div>
  );
};
