import { Fragment, useCallback, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Text looked up by its own English wording (src/i18n/locales/<lang>/plain.json).
 *
 * For screens written as content, such as Moment steps: the English stays where
 * it is written, and editing it shows the new English until it is translated,
 * never an outdated translation. Anything not in the list, such as words a
 * person typed or steps written for them by AI, is returned unchanged.
 * `plainTexts.test.ts` fails when one of these texts has no translation.
 */
export type Say = (english: string, values?: Record<string, string | number>) => string;

export function useSay(): Say {
  const { t } = useTranslation('plain');
  return useCallback<Say>(
    (english, values) => (english ? t(english, { ...values, ns: 'plain', keySeparator: false, nsSeparator: false, defaultValue: english }) : english),
    [t],
  );
}

/**
 * Shows the part between <em> and </em> in italics. A heading is translated as
 * one sentence, because the stressed word sits elsewhere in other languages.
 */
export function withEmphasis(text: string): ReactNode {
  const parts = text.split(/<em>(.*?)<\/em>/);
  if (parts.length === 1) return text;
  return parts.map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>));
}
