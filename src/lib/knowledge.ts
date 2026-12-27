import {
  localize,
  type ContentLanguage,
  type DailyQuestion,
  type QUESTION_CATEGORIES,
  type QUESTION_THEMES,
  type Reveal,
} from '@/contracts';
import { LANG } from './translate';

export type KnowledgeCategory = (typeof QUESTION_CATEGORIES)[number];

/** A Daily Question resolved to one language, as the KNO. screen renders it. */
export type KnowledgeQuestion = {
  id: string;
  /** The language the texts are really in: English until a question is translated. */
  language: ContentLanguage;
  category: KnowledgeCategory;
  eyebrow: string;
  question: string;
  options: readonly string[];
  correctIndex: number;
  answerTitle: string;
  summary: string;
  facts: readonly { label: string; value: string; detail: string }[];
  video?: { title: string; creator: string; url: string };
  sourceUrl: string;
  sourceLabel: string;
  theme: (typeof QUESTION_THEMES)[number];
  /** The scene, option notes and follow-up; missing until they are written for a question. */
  reveal?: Reveal;
};

export function toKnowledgeQuestion(daily: DailyQuestion, language: ContentLanguage = LANG): KnowledgeQuestion {
  const text = (value: Parameters<typeof localize>[0]) => localize(value, language);
  return {
    id: daily.slug,
    language: daily.text[language] ? language : 'en',
    category: daily.category,
    eyebrow: text(daily.eyebrow),
    question: text(daily.text),
    options: daily.options.map(text),
    correctIndex: daily.correctIndex,
    answerTitle: text(daily.answerTitle),
    summary: text(daily.summary),
    facts: daily.facts.map((fact) => ({ label: text(fact.label), value: text(fact.value), detail: text(fact.detail) })),
    ...(daily.video ? { video: { title: text(daily.video.title), creator: daily.video.creator, url: daily.video.url } } : {}),
    sourceUrl: daily.source.url,
    sourceLabel: text(daily.source.label),
    theme: daily.theme,
    ...(daily.reveal ? { reveal: daily.reveal } : {}),
  };
}

export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
