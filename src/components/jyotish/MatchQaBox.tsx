import React, { useState } from 'react';
import { AlertCircle, Loader2, Send } from 'lucide-react';
import type { MatchQaPair } from '../../../hooks/useMatchReading.js';
import { useLocale } from '../../../contexts/LocaleContext.js';
import { formatLocaleNumber } from '../../../lib/i18n/format.js';
import { KOOTA_LABEL } from './AshtaKootaTable.js';

interface MatchQaBoxProps {
  history: MatchQaPair[];
  asking: boolean;
  error: string | null;
  onAsk: (question: string) => Promise<void> | void;
}

const MAX_QUESTION_LENGTH = 500;

export const MatchQaBox: React.FC<MatchQaBoxProps> = ({ history, asking, error, onAsk }) => {
  const { locale, t } = useLocale();
  const [question, setQuestion] = useState('');

  const submit = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || asking) return;
    void onAsk(trimmed);
    setQuestion('');
  };

  const suggestions = [
    t('kundali.match.suggestion1'),
    t('kundali.match.suggestion2'),
    t('kundali.match.suggestion3'),
  ];

  return (
    <section className="surface-raised min-w-0 max-w-full p-6" aria-labelledby="match-qa-heading">
      <h2 id="match-qa-heading" className="font-display text-xl font-semibold text-[#241D1B]">
        {t('kundali.match.qaTitle')}
      </h2>
      <p className="mt-1 text-sm text-[#514541]">{t('kundali.match.qaHint')}</p>

      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit(question);
        }}
      >
        <label htmlFor="match-question" className="sr-only">
          {t('kundali.match.qaTitle')}
        </label>
        <textarea
          id="match-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder={t('kundali.match.qaPlaceholder')}
          maxLength={MAX_QUESTION_LENGTH}
          rows={3}
          disabled={asking}
          className="w-full rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 py-2.5 text-sm text-[#241D1B] placeholder:text-[#514541] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#8F221B]/30 shadow-xs disabled:cursor-not-allowed disabled:opacity-60"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-xs text-[#514541]">
            {formatLocaleNumber(question.length, locale, { useGrouping: false })}
            {' / '}
            {formatLocaleNumber(MAX_QUESTION_LENGTH, locale, { useGrouping: false })}
          </span>
          <button type="submit" className="button-primary" disabled={asking || question.trim().length === 0}>
            {asking ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="mr-2 h-4 w-4" aria-hidden="true" />
            )}
            {asking ? t('kundali.match.askingLabel') : t('kundali.match.ask')}
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="mt-3 flex items-start gap-2 rounded-lg border border-[#A52D25]/25 bg-[#F8F3ED] px-4 py-3 text-sm text-[#241D1B]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#514541]">
          {t('kundali.match.suggestedTitle')}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setQuestion(suggestion)}
              className="rounded-full border border-[#E9DED7] bg-[#F8F3ED] px-3 py-1.5 text-xs font-medium text-[#514541] transition-colors hover:border-[#A52D25] hover:text-[#241D1B]"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {history.length > 0 && (
        <ol className="mt-5 space-y-4">
          {history.map((pair, index) => (
            <li key={`match-qa-${index}`} className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4">
              <p className="text-sm font-semibold text-[#241D1B]">{pair.question}</p>
              <p className="mt-1.5 text-sm leading-6 text-[#514541]">{pair.answer.answer}</p>
              {pair.answer.relevantKootas.length > 0 && (
                <p className="mt-2 flex flex-wrap gap-1.5">
                  {pair.answer.relevantKootas.map((koota) => (
                    <span
                      key={koota}
                      className="rounded-full border border-[#E9DED7] bg-[#F8F3ED] px-2 py-0.5 text-[11px] font-medium text-[#514541]"
                    >
                      {t(KOOTA_LABEL[koota])}
                    </span>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};
