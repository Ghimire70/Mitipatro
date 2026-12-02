import React, { useState } from 'react';
import { Loader2, MessageCircle, Send } from 'lucide-react';
import type { JyotishClientChart } from '../../../lib/jyotish/client.js';
import type { BirthDetails } from '../../../lib/jyotish/types.js';
import { useJyotishReading } from '../../../hooks/useJyotishReading.js';
import { useLocale } from '../../../contexts/LocaleContext';
import { formatLocaleNumber } from '../../../lib/i18n/format';

export interface AskJyotishBoxProps {
  birthDetails: BirthDetails | null;
  chart?: JyotishClientChart;
  language?: string;
}

export const AskJyotishBox: React.FC<AskJyotishBoxProps> = ({
  birthDetails,
  chart,
  language = 'en',
}) => {
  const [question, setQuestion] = useState('');
  const { locale, t } = useLocale();
  const starterQuestions = [
    t('jyotish.starterDasha'),
    t('jyotish.starterCareer'),
    t('jyotish.starterRelationships'),
    t('jyotish.starterSadeSati'),
  ];
  const {
    history,
    asking,
    askError,
    submitQuestion,
  } = useJyotishReading({ birthDetails, chart, language: locale, locale });

  const submit = () => {
    if (!asking) {
      void submitQuestion(question);
    }
  };

  return (
    <section
      aria-labelledby="ask-jyotish-heading"
      className="surface-raised"
    >
      <div className="flex items-center gap-2">
        <MessageCircle className="h-5 w-5 text-[#A52D25]" aria-hidden="true" />
        <h2
          id="ask-jyotish-heading"
          className="font-display text-xl font-semibold text-[#241D1B]"
        >
          {t('kundali.askJyotish')}
        </h2>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label={t('jyotish.suggestedQuestions')}>
        {starterQuestions.map((starter) => (
          <button
            key={starter}
            type="button"
            onClick={() => setQuestion(starter)}
            disabled={asking}
            className="rounded-full border border-[#E9DED7] bg-[#F8F3ED] px-3 py-1.5 text-left text-xs font-medium text-[#514541] transition-all hover:border-[#A52D25]/40 hover:text-[#84251F] hover:bg-[#FDF2EF] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C23A30]"
          >
            {starter}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <label htmlFor="jyotish-question" className="sr-only">
          {t('jyotish.questionLabel')}
        </label>
        <textarea
          id="jyotish-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
              event.preventDefault();
              submit();
            }
          }}
          maxLength={500}
          rows={3}
          placeholder={t('jyotish.questionPlaceholder')}
          className="w-full resize-y rounded-lg border border-[#E9DED7] bg-[#FFFFFF] px-3 py-2.5 text-sm leading-6 text-[#241D1B] placeholder:text-[#82756F] focus:border-[#A52D25] focus:outline-none focus:ring-1 focus:ring-[#C23A30]/30 shadow-xs"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-xs tabular-nums text-[#82756F]">
            {formatLocaleNumber(question.length, locale)}/{formatLocaleNumber(500, locale)}
          </span>
          <button
            type="button"
            onClick={submit}
            disabled={asking || !birthDetails || question.trim().length === 0}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#A52D25] px-4 py-2 text-sm font-semibold text-white border border-[#A52D25] transition-all hover:bg-[#84251F] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C23A30] shadow-sm"
          >
            {asking ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            {asking ? t('loadingStates.asking') : t('common.submit')}
          </button>
        </div>
      </div>

      {askError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-[#A52D25]/30 bg-[#FDF2EF] px-4 py-3 text-sm text-[#84251F] shadow-xs"
        >
          {askError}
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-6 space-y-4" aria-live="polite">
          {history.map((item, index) => (
            <article
              key={`${index}-${item.question}`}
              className="rounded-lg border border-[#E9DED7] bg-[#F8F3ED] p-4 shadow-xs"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-[#82756F]">
                {locale === 'ne' ? 'प्रश्न' : 'Question'}
              </p>
              <p className="mt-1 text-sm font-medium text-[#241D1B]">{item.question}</p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#A52D25]">
                {t('jyotish.answerLabel')}
              </p>
              <p className="mt-1 text-sm leading-7 text-[#514541]">{item.answer.answer}</p>

              {(item.answer.relevantHouses.length > 0 ||
                item.answer.relevantDashas.length > 0) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {item.answer.relevantHouses.map((house) => (
                    <span
                      key={`house-${house}`}
                      className="rounded-full border border-[#E9DED7] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#514541]"
                    >
                      {t('jyotish.house')} {formatLocaleNumber(house, locale)}
                    </span>
                  ))}
                  {item.answer.relevantDashas.map((graha) => (
                    <span
                      key={`graha-${graha}`}
                      className="rounded-full border border-[#A52D25]/20 bg-[#FDF2EF] px-2.5 py-1 text-xs font-semibold text-[#84251F]"
                    >
                      {t('jyotish.graha')}: {graha}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
