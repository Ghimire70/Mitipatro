// src/components/FaqSection.tsx
import React, { useCallback, useMemo, useState } from 'react';
import type { FaqItem } from '../../lib/seo';

interface FaqSectionProps {
  heading?: string;
  faqs: FaqItem[];
  searchQuery?: string;
  category?: string;
  pageSize?: number;
}

export const FaqSection: React.FC<FaqSectionProps> = ({
  heading = 'Frequently Asked Questions',
  faqs,
  searchQuery,
  category,
  pageSize = 10,
}) => {
  const usableFaqs = useMemo(
    () => faqs.filter((item) => item.question?.trim() && item.answer?.trim()),
    [faqs],
  );

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    return usableFaqs.filter((item) => {
      const matchSearch =
        !searchQuery ||
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = !category || item.intent === category || item.category === category;
      return matchSearch && matchCategory;
    });
  }, [usableFaqs, searchQuery, category]);

  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice(page * pageSize, (page + 1) * pageSize);

  const toggleItem = useCallback((key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  if (filtered.length === 0) return null;

  return (
    <section aria-labelledby="faq-heading" className="mt-12 border-t border-stone-200 pt-10">
      <h2 id="faq-heading" className="font-display text-2xl font-semibold text-stone-900">
        {heading}
      </h2>
      <dl className="mt-6 divide-y divide-stone-200 border-y border-stone-200">
        {paginated.map((item) => {
          const key = item.id ?? item.question;
          const isOpen = expanded[key] ?? true;
          const contentId = `faq-${key.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48)}`;
          return (
            <div key={key} className="py-5">
              <dt>
                <button
                  type="button"
                  className="flex w-full items-start justify-between gap-4 text-left text-base font-semibold text-stone-900"
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                  onClick={() => toggleItem(key)}
                >
                  <span className="min-w-0 flex-1">{item.question}</span>
                  <span aria-hidden="true" className="mt-0.5 shrink-0 text-stone-500">{isOpen ? '−' : '+'}</span>
                </button>
              </dt>
              <dd
                id={contentId}
                hidden={!isOpen}
                className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600"
              >
                {item.answer}
              </dd>
            </div>
          );
        })}
      </dl>

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-xs text-stone-500">
            Showing {page * pageSize + 1}-{Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(p - 1, 0))}
              className="px-3 py-1.5 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none border border-stone-200 bg-white text-stone-700"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(p + 1, totalPages - 1))}
              className="px-3 py-1.5 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none border border-stone-200 bg-white text-stone-700"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
