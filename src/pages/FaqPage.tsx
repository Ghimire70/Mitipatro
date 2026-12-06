// src/pages/FaqPage.tsx
//
// Dedicated FAQ hub at /faq. Searchable, category-filtered, paginated Q&A.
// Initial HTML includes a small curated, verified FAQ subset (SSR-visible).
// Full FAQ shards are loaded only on user interaction (search/category/load more).
//
// /faq is noindex by default (per AGENTS.md / SEO config): hidden from sitemap
// and not promoted for indexing until explicitly opted in.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FaqIndex, FaqItem } from '../../lib/faqTypes';
import { CURATED_FAQS } from '../../lib/faq/curatedFaqs';
import { FaqSection } from '../components/FaqSection';
import { FaqSearchBox } from '../components/FaqSearchBox';
import { FaqCategoryTabs } from '../components/FaqCategoryTabs';
import { useLocale } from '../../contexts/LocaleContext';

interface FaqPageProps {
  onNavigate: (path: string) => void;
}

function mergeFaqs(items: FaqItem[]): FaqItem[] {
  const seen = new Set<string>();
  const out: FaqItem[] = [];
  for (const item of items) {
    const q = item.question?.trim();
    const a = item.answer?.trim();
    if (!q || !a) continue;
    const key = (item.id && item.id.trim()) || `${item.intent}|${q.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export const FaqPage: React.FC<FaqPageProps> = ({ onNavigate }) => {
  const { t } = useLocale();
  const [index, setIndex] = useState<FaqIndex | null>(null);
  const [extraFaqs, setExtraFaqs] = useState<FaqItem[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadedAll, setLoadedAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const loadStartedRef = useRef(false);

  const allFaqs = useMemo(() => mergeFaqs([...CURATED_FAQS, ...extraFaqs]), [extraFaqs]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const item of CURATED_FAQS) if (item.category) set.add(item.category);
    if (index) {
      for (const s of index.shards) {
        if (s.category && s.category !== 'search-demand') set.add(s.category);
      }
    } else {
      for (const item of extraFaqs) if (item.category && item.category !== 'search-demand') set.add(item.category);
    }
    return [...set].sort();
  }, [index, extraFaqs]);

  const filtered = useMemo(() => {
    return allFaqs.filter((item) => {
      const matchSearch =
        !searchQuery ||
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory =
        activeCategory === 'all' || item.intent === activeCategory || item.category === activeCategory;
      return matchSearch && matchCategory;
    });
  }, [allFaqs, searchQuery, activeCategory]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice(page * pageSize, (page + 1) * pageSize);

  const loadAllShards = useCallback(async () => {
    if (loadedAll || loadingMore || loadStartedRef.current) return;
    loadStartedRef.current = true;
    setLoadingMore(true);
    try {
      let idx = index;
      if (!idx) {
        const res = await fetch('/data/faqs/index.json', { cache: 'no-store' });
        if (!res.ok) throw new Error(`index.json ${res.status}`);
        idx = (await res.json()) as FaqIndex;
        setIndex(idx);
      }
      const shards = (idx.shards || []).filter((s) => s.category !== 'search-demand');
      const loaded: FaqItem[] = [];
      for (let i = 0; i < shards.length; i += 3) {
        const batch = shards.slice(i, i + 3);
        const results = await Promise.all(batch.map(async (s) => {
          try {
            const res = await fetch(s.path, { cache: 'no-store' });
            if (!res.ok) return [] as FaqItem[];
            const data = (await res.json()) as { faqs?: FaqItem[] };
            return (data.faqs ?? []).filter((item) => item.question?.trim() && item.answer?.trim() && item.category !== 'search-demand');
          } catch {
            return [] as FaqItem[];
          }
        }));
        for (const arr of results) loaded.push(...arr);
        setExtraFaqs((prev) => mergeFaqs([...prev, ...loaded]));
      }
      setLoadedAll(true);
    } catch (err) {
      console.warn('[FaqPage] Failed to load FAQ shards:', err);
      loadStartedRef.current = false; // allow retry
    } finally {
      setLoadingMore(false);
    }
  }, [index, loadedAll, loadingMore]);

  const handleSearch = useCallback((q: string) => {
    setSearchQuery(q);
    setPage(0);
    if (q.trim()) void loadAllShards();
  }, [loadAllShards]);

  const handleCategory = useCallback((cat: string) => {
    setActiveCategory(cat);
    setPage(0);
    if (cat !== 'all') void loadAllShards();
  }, [loadAllShards]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-stone-500 mb-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="hover:text-[#9A3412] hover:underline"
        >
          {t('faq.breadcrumbHome')}
        </a>
        <span className="mx-2">/</span>
        <span className="text-stone-800">{t('faq.breadcrumbFaq')}</span>
      </nav>

      <h1 className="font-display text-3xl font-bold text-stone-900 mb-2">
        {t('faq.title')}
      </h1>
      <p className="mb-8 max-w-2xl text-stone-600">
        {t('faq.description')}
      </p>

      <FaqSearchBox
        value={searchQuery}
        onChange={setSearchQuery}
        onSearch={handleSearch}
        placeholder={t('faq.searchPlaceholder')}
      />

      <FaqCategoryTabs
        categories={categories}
        activeCategory={activeCategory}
        onCategory={handleCategory}
        allLabel={t('faq.allCategories')}
      />

      <FaqSection
        heading={`${filtered.length} ${t('faq.questionsCount')}`}
        faqs={paginated}
        searchQuery={searchQuery}
        category={activeCategory === 'all' ? undefined : activeCategory}
        pageSize={pageSize}
      />
      {filtered.length === 0 && (
        <p className="mt-6 text-sm text-stone-600">
          {loadingMore ? t('faq.loading') : (searchQuery ? `No results found for "${searchQuery}".` : 'No questions available in this category yet.')}
        </p>
      )}

      {!loadedAll && (
        <div className="mt-6 flex flex-col items-start gap-2">
          <button
            type="button"
            onClick={() => void loadAllShards()}
            disabled={loadingMore}
            className="rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-[#F3EFE6]/50 disabled:opacity-60"
          >
            {loadingMore ? t('faq.loading') : t('faq.loadMore')}
          </button>
          <p className="text-xs text-stone-500">{t('faq.loadMoreHint')}</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between">
          <p className="text-xs text-stone-500">
            Showing {page * pageSize + 1}-{' '}
            {Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length}
          </p>
          <div className="flex gap-1">
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(p - 1, 0))}
              className="px-3 py-1.5 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none bg-white border border-stone-200 text-stone-400"
            >
              Prev
            </button>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(p + 1, totalPages - 1))}
              className="button-primary px-3 py-1.5 rounded-md text-sm font-semibold text-white whitespace-nowrap shrink-0"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
