import { Children, Fragment, type ReactNode } from 'react';
import { getLocales } from 'expo-localization';
import { localize as localizeIn, type ContentLanguage, type LocalizedText } from '@/contracts';
import { TR } from './translations.tr';

/**
 * The app's language: Turkish when the device's first language is Turkish, English otherwise.
 * English is the main language: the English text is the key, and anything without a Turkish
 * translation shows in English. Read once at launch, so module-level text can use it too.
 */
export function detectLanguage(tag: string | null | undefined): ContentLanguage {
  return tag?.trim().split(/[-_]/)[0]?.toLowerCase() === 'tr' ? 'tr' : 'en';
}

const deviceTag = getLocales()[0]?.languageTag;
export const LANG: ContentLanguage = detectLanguage(deviceTag);
/** For dates and times: the device's own English (en-GB, en-US…), Turkish, or plain English. */
export const LOCALE = LANG === 'tr' ? 'tr-TR' : deviceTag?.toLowerCase().startsWith('en') ? deviceTag : 'en';

const SLOT = /\{(\d+)\}/g;

/** `key` in a language, with `{0}`, `{1}`… replaced by the values. */
export function translate(language: ContentLanguage, key: string, values: readonly (string | number)[] = []): string {
  const text = (language === 'tr' ? TR[key] : undefined) ?? key;
  return text.replace(SLOT, (slot, index: string) => String(values[Number(index)] ?? slot));
}

/** UI text: `t('{0} players ready', 3)`. Write whole sentences; Turkish orders words differently. */
export function t(key: string, ...values: (string | number)[]): string {
  return translate(LANG, key, values);
}

/** Like `t`, for sentences with elements inside: `tx('Showing {0} next to your name.', <strong>…</strong>)`. */
export function tx(key: string, ...nodes: ReactNode[]): ReactNode {
  return translate(LANG, key)
    .split(/(\{\d+\})/)
    .map((part, position) => {
      const slot = /^\{(\d+)\}$/.exec(part);
      return <Fragment key={position}>{slot ? nodes[Number(slot[1])] : part}</Fragment>;
    });
}

/** Text the API writes in English (unlock rules, Username errors): its numbers become the `{0}` slots. */
export function serverText(text: string, language: ContentLanguage = LANG): string {
  const values: string[] = [];
  const key = text.replace(/\d+/g, (value) => `{${values.push(value) - 1}}`);
  return translate(language, key, values);
}

/** Content text (quizzes, questions, awards) in the app's language, or English until it's translated. */
export function localize(text: LocalizedText): string {
  return localizeIn(text, LANG);
}

/**
 * Prepares text for a `textTransform: 'uppercase'` style. React Native capitalises i as I, but
 * Turkish needs İ. Pass `language` for content that may still be in English.
 */
export function turkishCaps(children: ReactNode, language: ContentLanguage = LANG): ReactNode {
  if (language !== 'tr') return children;
  return Children.map(children, (child) => (typeof child === 'string' ? child.replaceAll('i', 'İ') : child));
}
