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

/**
 * Builds a sentence that holds a link or styled words: `<link>…</link>` in the
 * text is handed to `parts.link`. Translators move the tags with the words.
 */
export function withParts(text: string, parts: Record<string, (words: string) => ReactNode>): ReactNode {
  return text.split(/(<(\w+)>.*?<\/\2>)/).map((piece, i, all) => {
    if (i % 3 === 2) return null;
    const name = i % 3 === 1 ? all[i + 1] : undefined;
    const words = name ? piece.slice(name.length + 2, -(name.length + 3)) : piece;
    return <Fragment key={i}>{name && parts[name] ? parts[name](words) : words}</Fragment>;
  });
}

/** The English itself, for code that builds sentences outside a screen. */
export const inEnglish: Say = (english, values = {}) => english.replace(/{{(\w+)}}/g, (whole, name) => String(values[name] ?? whole));
