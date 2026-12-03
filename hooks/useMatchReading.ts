import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  askMatchQuestion,
  fetchMatchReading,
  JyotishApiError,
  type MatchPartnerPayload,
  type MatchQuestionResponse,
  type MatchReadingResponse,
} from '../lib/jyotish/client.js';
import type { GunMilanResult } from '../lib/jyotish/matching.js';
import type { Locale } from '../lib/i18n/types.js';
import { getJyotishCacheKey } from './useJyotishReading.js';
import { useLocale } from '../contexts/LocaleContext.js';

export interface MatchQaPair {
  question: string;
  answer: MatchQuestionResponse;
}

interface UseMatchReadingOptions {
  partnerA: MatchPartnerPayload | null;
  partnerB: MatchPartnerPayload | null;
  language?: string;
  locale?: Locale;
}

interface UseMatchReadingResult {
  reading: MatchReadingResponse | null;
  loading: boolean;
  error: string | null;
  generateReading: () => Promise<void>;
  reset: () => void;
  history: MatchQaPair[];
  asking: boolean;
  askError: string | null;
  submitQuestion: (question: string) => Promise<void>;
  /** Server-recomputed score from the most recent AI response. */
  authoritativeScore: GunMilanResult | null;
  /** Cache key the authoritative score belongs to; null when absent. */
  authoritativeScoreKey: string | null;
}

const MATCH_READING_CACHE_PREFIX = 'mitipatro:jyotish:match-reading:';
const MAX_QUESTION_LENGTH = 500;

function getCacheStorageKey(cacheKey: string): string {
  return `${MATCH_READING_CACHE_PREFIX}${encodeURIComponent(cacheKey)}`;
}

function readCachedReading(storageKey: string): MatchReadingResponse | null {
  if (typeof window === 'undefined') return null;
  try {
    const cached = window.sessionStorage.getItem(storageKey);
    return cached ? JSON.parse(cached) as MatchReadingResponse : null;
  } catch {
    return null;
  }
}

export function useMatchReading({
  partnerA,
  partnerB,
  language = 'en',
  locale,
}: UseMatchReadingOptions): UseMatchReadingResult {
  const { t } = useLocale();

  const cacheKey = useMemo(() => {
    if (!partnerA || !partnerB) return null;
    const keyA = getJyotishCacheKey(partnerA.birthDetails, locale ?? 'en');
    const keyB = getJyotishCacheKey(partnerB.birthDetails, locale ?? 'en');
    return `${keyA}::${keyB}`;
  }, [partnerA, partnerB, locale]);

  const cacheStorageKey = cacheKey ? getCacheStorageKey(cacheKey) : null;

  const [reading, setReading] = useState<MatchReadingResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<MatchQaPair[]>([]);
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  // The score is stored together with the partner-pair key it belongs to, so
  // a response for one couple can never be displayed for another couple.
  const [serverScore, setServerScore] = useState<{ key: string; score: GunMilanResult } | null>(null);
  const authoritativeScore = serverScore && serverScore.key === cacheStorageKey
    ? serverScore.score
    : null;

  useEffect(() => {
    if (!cacheStorageKey) {
      setReading(null);
      setError(null);
      setServerScore(null);
      setHistory([]);
      return;
    }
    const cached = readCachedReading(cacheStorageKey);
    setReading(cached);
    setServerScore(cached ? { key: cacheStorageKey, score: cached.score } : null);
    setError(null);
    setHistory([]);
  }, [cacheStorageKey]);

  const generateReading = useCallback(async () => {
    if (!partnerA || !partnerB) {
      setError(t('errors.birthDetailsRequired'));
      return;
    }

    if (cacheStorageKey) {
      const cached = readCachedReading(cacheStorageKey);
      if (cached) {
        setReading(cached);
        setServerScore({ key: cacheStorageKey, score: cached.score });
        setError(null);
        return;
      }
    }

    setLoading(true);
    setError(null);
    try {
      const result = await fetchMatchReading({
        mode: 'match_reading',
        partnerA,
        partnerB,
        language,
        locale,
      });
      setReading(result);
      // The server recomputes both charts and the score; prefer its result.
      if (cacheStorageKey) {
        setServerScore({ key: cacheStorageKey, score: result.score });
      }
      if (cacheStorageKey && typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(cacheStorageKey, JSON.stringify(result));
        } catch {
          // Reading still works when session storage is unavailable.
        }
      }
    } catch (caught) {
      setError(
        caught instanceof JyotishApiError
          ? caught.message
          : t('errors.readingFailed'),
      );
    } finally {
      setLoading(false);
    }
  }, [partnerA, partnerB, language, locale, cacheStorageKey, t]);

  const reset = useCallback(() => {
    setReading(null);
    setLoading(false);
    setError(null);
    setServerScore(null);
    setHistory([]);
    setAskError(null);
    if (cacheStorageKey && typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(cacheStorageKey);
      } catch {
        // State reset remains effective when session storage is unavailable.
      }
    }
  }, [cacheStorageKey]);

  const submitQuestion = useCallback(async (question: string) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) {
      setAskError(t('errors.emptyQuestion'));
      return;
    }
    if (trimmedQuestion.length > MAX_QUESTION_LENGTH) {
      setAskError(t('errors.questionTooLong'));
      return;
    }
    if (!partnerA || !partnerB) {
      setAskError(t('errors.birthDetailsRequired'));
      return;
    }

    setAsking(true);
    setAskError(null);
    try {
      const result = await askMatchQuestion({
        mode: 'match_question',
        partnerA,
        partnerB,
        language,
        locale,
        question: trimmedQuestion,
      });
      if (cacheStorageKey) {
        setServerScore({ key: cacheStorageKey, score: result.score });
      }
      setHistory((current) => [
        ...current,
        { question: trimmedQuestion, answer: result },
      ]);
    } catch (caught) {
      setAskError(
        caught instanceof JyotishApiError
          ? caught.message
          : t('errors.questionFailed'),
      );
    } finally {
      setAsking(false);
    }
  }, [partnerA, partnerB, language, locale, cacheStorageKey, t]);

  return {
    reading,
    loading,
    error,
    generateReading,
    reset,
    history,
    asking,
    askError,
    submitQuestion,
    authoritativeScore,
    authoritativeScoreKey: serverScore?.key ?? null,
  };
}
