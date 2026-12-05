import React from 'react';
import { ArrowRight, BookOpen, CalendarDays, Clock3 } from 'lucide-react';
import { getPublishedPosts } from '../../lib/blog/index';
import type { BlogPost } from '../../lib/blog/types';
import { useLocale } from '../../contexts/LocaleContext';

interface BlogIndexPageProps {
  onNavigate: (path: string) => void;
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

export const BlogIndexPage: React.FC<BlogIndexPageProps> = ({ onNavigate }) => {
  const { t } = useLocale();
  const posts = getPublishedPosts();
  const featuredPost = posts.find((post) => post.featured) ?? posts[0];
  const remainingPosts = featuredPost ? posts.filter((post) => post.slug !== featuredPost.slug) : posts;

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  const PostMeta = ({ post }: { post: BlogPost }) => {
    const minutes = estimateReadingTime(post);
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#82756F]">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{minutes} {t('blog.minRead')}</span>
        </span>
      </div>
    );
  };

  const renderCard = (post: BlogPost) => (
    <article key={post.slug} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9DED7] bg-white shadow-xs transition-shadow hover:shadow-sm">
      {post.coverImage?.src ? (
        <a href={`/blog/${post.slug}`} onClick={(e) => handleLink(e, `/blog/${post.slug}`)} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25]">
          <img
            src={post.coverImage.src}
            alt={post.coverImage.alt}
            width={post.coverImage.width}
            height={post.coverImage.height}
            loading="lazy"
            className="aspect-[16/9] w-full object-cover"
          />
        </a>
      ) : (
        <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#F8F3ED] via-[#FBF8F4] to-[#F3E8E1]" aria-hidden="true" />
      )}
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A52D25]">{post.category}</p>
        <h2 className="mt-3 font-display text-xl font-semibold leading-snug text-[#241D1B]">
          <a
            href={`/blog/${post.slug}`}
            onClick={(e) => handleLink(e, `/blog/${post.slug}`)}
            className="rounded-sm transition-colors hover:text-[#A52D25] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25]"
          >
            {post.title}
          </a>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#514541]">{post.excerpt}</p>
        <div className="mt-5 pt-4 border-t border-[#F0E4DD]">
          <PostMeta post={post} />
        </div>
        <a
          href={`/blog/${post.slug}`}
          onClick={(e) => handleLink(e, `/blog/${post.slug}`)}
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm"
        >
          {t('blog.readArticle')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </article>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-[#82756F]">
        <a href="/" onClick={(e) => handleLink(e, '/')} className="hover:text-[#A52D25] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">
          {t('blog.breadcrumbHome')}
        </a>
        <span className="mx-2" aria-hidden="true">/</span>
        <span className="text-[#241D1B]">{t('blog.breadcrumbBlog')}</span>
      </nav>

      <header className="mt-6 rounded-2xl border border-[#E9DED7] bg-gradient-to-br from-[#FFFDFC] via-[#FBF7F3] to-[#F5EBE5] p-6 sm:p-8 lg:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A52D25]">{t('blog.eyebrow')}</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#241D1B] sm:text-4xl lg:text-5xl">
          {t('blog.title')}
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#514541] sm:text-base">
          {t('blog.description')}
        </p>
      </header>

      {posts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#E9DED7] bg-white p-8 sm:p-10 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8F3ED] text-[#A52D25]">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#241D1B]">{t('blog.emptyTitle')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#514541]">
            {t('blog.emptyMessage')}
          </p>
        </div>
      ) : (
        <>
          {featuredPost && (
            <section aria-labelledby="featured-post-heading" className="mt-8">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 id="featured-post-heading" className="font-display text-xl font-semibold text-[#241D1B]">{t('blog.featuredArticle')}</h2>
              </div>
              <article className="grid overflow-hidden rounded-2xl border border-[#E9DED7] bg-white shadow-xs lg:grid-cols-2">
                {featuredPost.coverImage?.src ? (
                  <a href={`/blog/${featuredPost.slug}`} onClick={(e) => handleLink(e, `/blog/${featuredPost.slug}`)} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A52D25]">
                    <img
                      src={featuredPost.coverImage.src}
                      alt={featuredPost.coverImage.alt}
                      width={featuredPost.coverImage.width}
                      height={featuredPost.coverImage.height}
                      className="h-full min-h-[240px] w-full object-cover"
                      loading="lazy"
                    />
                  </a>
                ) : (
                  <div className="min-h-[240px] bg-gradient-to-br from-[#F8F3ED] via-[#FBF8F4] to-[#F3E8E1]" aria-hidden="true" />
                )}
                <div className="p-6 sm:p-8 flex flex-col justify-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A52D25]">{featuredPost.category}</p>
                  <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold leading-tight text-[#241D1B]">
                    <a href={`/blog/${featuredPost.slug}`} onClick={(e) => handleLink(e, `/blog/${featuredPost.slug}`)} className="hover:text-[#A52D25] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] rounded-sm">
                      {featuredPost.title}
                    </a>
                  </h3>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#514541]">{featuredPost.description || featuredPost.excerpt}</p>
                  <div className="mt-5"><PostMeta post={featuredPost} /></div>
                  <a href={`/blog/${featuredPost.slug}`} onClick={(e) => handleLink(e, `/blog/${featuredPost.slug}`)} className="mt-6 inline-flex items-center gap-2 self-start rounded-md bg-[#A52D25] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8F221B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A52D25] focus-visible:ring-offset-2">
                    {t('blog.readArticle')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            </section>
          )}

          {remainingPosts.length > 0 && (
            <section aria-labelledby="latest-posts-heading" className="mt-10">
              <h2 id="latest-posts-heading" className="font-display text-xl font-semibold text-[#241D1B] mb-4">{t('blog.latestArticles')}</h2>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {remainingPosts.map(renderCard)}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
