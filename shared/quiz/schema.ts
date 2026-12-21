import { z } from 'zod'
import { slugSchema } from '../content-schema'

/** Raised only when the JSON shape changes in a way old quiz files cannot follow. */
export const QUIZ_SCHEMA_VERSION = 1

/** Levels in the order the start screen shows them. */
export const quizLevels = ['junior', 'middle', 'senior'] as const

/** Languages of code blocks the browser highlighter loads; a new language needs its grammar in `useCodeHighlighter`. */
export const quizCodeLanguages = ['vue', 'vue-html', 'js', 'ts'] as const

/** Question, option and topic ids: readable kebab-case names that stay the same when the text is edited. */
const idSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)

/** Every visible text exists in both site languages, so the two versions cannot drift apart silently. */
const localizedText = z.strictObject({ en: z.string().trim().min(1), ru: z.string().trim().min(1) })

/** Inline code is marked with backticks, so they must come in pairs; code that contains a backtick goes into an option's `code`. */
const markedText = localizedText.refine(
  text => [text.en, text.ru].every(value => (value.match(/`/g) ?? []).length % 2 === 0),
  'Inline code backticks must come in pairs'
)

const codeFileSchema = z.strictObject({
  file: z.string().min(1).max(80),
  lang: z.enum(quizCodeLanguages),
  source: z.string().min(1)
})

const docsLinkSchema = z.strictObject({
  url: z.string().url().regex(/^https:\/\//),
  title: localizedText
})

/** An option is either prose (translated) or code (the same in both languages, shown as code). */
const optionSchema = z.strictObject({
  id: idSchema,
  text: markedText.optional(),
  code: z.string().min(1).optional(),
  correct: z.boolean(),
  why: markedText.optional()
}).refine(option => Boolean(option.text) !== Boolean(option.code), 'An option has either `text` or `code`')

/** Library versions an answer was checked on, for example `{ "vue": "3.5.44" }`. */
const verifiedWithSchema = z.record(z.string().min(1), z.string().regex(/^\d+\.\d+\.\d+$/))
  .refine(versions => Object.keys(versions).length > 0, 'At least one library version is required')

export const quizQuestionSchema = z.strictObject({
  id: idSchema,
  level: z.enum(quizLevels),
  topics: z.array(idSchema).min(1),
  verifiedWith: verifiedWithSchema,
  docs: z.array(docsLinkSchema).min(1),
  question: markedText,
  code: z.array(codeFileSchema).default([]),
  shuffleOptions: z.boolean(),
  options: z.array(optionSchema).min(2).max(4),
  explanation: markedText
}).superRefine((question, context) => {
  const rightCount = question.options.filter(option => option.correct).length
  if (rightCount !== 1) context.addIssue({ code: 'custom', message: `Question ${question.id} has ${rightCount} right options; exactly one is required` })

  const optionIds = question.options.map(option => option.id)
  if (new Set(optionIds).size !== optionIds.length) context.addIssue({ code: 'custom', message: `Question ${question.id} repeats an option id` })
})

export const quizSchema = z.strictObject({
  schemaVersion: z.literal(QUIZ_SCHEMA_VERSION),
  slug: slugSchema,
  /** The name the page uses in "Checked on …" and in search snippets, for example "Vue". */
  technology: z.string().min(1).max(40),
  title: localizedText,
  description: localizedText,
  topics: z.array(z.strictObject({ id: idSchema, title: localizedText })).min(1),
  questions: z.array(quizQuestionSchema).min(1)
}).superRefine((quiz, context) => {
  const questionIds = quiz.questions.map(question => question.id)
  const repeated = questionIds.filter((id, index) => questionIds.indexOf(id) !== index)
  if (repeated.length) context.addIssue({ code: 'custom', message: `Repeated question ids: ${[...new Set(repeated)].join(', ')}` })

  const topicIds = new Set(quiz.topics.map(topic => topic.id))
  for (const question of quiz.questions) {
    const unknown = question.topics.filter(topic => !topicIds.has(topic))
    if (unknown.length) context.addIssue({ code: 'custom', message: `Question ${question.id} uses unknown topics: ${unknown.join(', ')}` })
  }
})

export type Quiz = z.infer<typeof quizSchema>
export type QuizQuestion = z.infer<typeof quizQuestionSchema>
export type QuizOption = QuizQuestion['options'][number]
export type QuizLevel = (typeof quizLevels)[number]
export type QuizCodeFile = QuizQuestion['code'][number]
export type LocalizedText = Quiz['title']
