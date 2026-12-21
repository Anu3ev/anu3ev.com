import { quizLevels, type Quiz, type QuizLevel, type QuizQuestion } from './schema'

export type QuizLocale = 'en' | 'ru'

/** `instant`: right or wrong is shown after each answer and the answer is final; `end`: answers can change until Finish. */
export type QuizRevealMode = 'instant' | 'end'

export interface QuizSettings {
  levels: QuizLevel[]
  count: number | 'all'
  reveal: QuizRevealMode
}

/** Everything a run needs after a reload; kept in the browser's localStorage. */
export interface QuizRun {
  /** Fingerprint of the questions the run was built from; a run from other questions is dropped. */
  fingerprint: string
  settings: QuizSettings
  questionIds: string[]
  /** Option ids in the order this run shows them, so a reload does not reshuffle. */
  optionOrder: Record<string, string[]>
  answers: Record<string, string>
  currentIndex: number
  startedAt: string
  finishedAt: string | null
}

/** Preset run sizes; the start screen offers only the ones smaller than the questions available, plus "All". */
export const QUIZ_SIZES: readonly number[] = [10, 20, 30]

/** Questions of the chosen levels, in file order. */
export function questionsForLevels({ quiz, levels }: { quiz: Quiz, levels: readonly QuizLevel[] }) {
  return quiz.questions.filter(question => levels.includes(question.level))
}

/** Count buttons for this many available questions: only sizes that would not equal or exceed "All". */
export function availableSizes(available: number) {
  return QUIZ_SIZES.filter(size => size < available)
}

/** Levels that have at least one question; a level without questions is not offered at all. */
export function levelsWithQuestions(quiz: Quiz) {
  return quizLevels.filter(level => quiz.questions.some(question => question.level === level))
}

/** A shuffled copy (Fisher–Yates); `random` is injectable so tests get a fixed order. */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1))
    const current = result[index] as T
    result[index] = result[target] as T
    result[target] = current
  }
  return result
}

/**
 * Picks the run's questions and fixes the option order of each one.
 * Yes/no and true/false questions keep their order (`shuffleOptions: false`) so "Yes" is always first.
 */
export function createRun({ quiz, settings, random = Math.random, now = new Date() }: {
  quiz: Quiz
  settings: QuizSettings
  random?: () => number
  now?: Date
}): QuizRun {
  const pool = questionsForLevels({ quiz, levels: settings.levels })
  const size = settings.count === 'all' ? pool.length : Math.min(settings.count, pool.length)
  const picked = shuffled(pool, random).slice(0, size)
  const optionOrder = Object.fromEntries(picked.map((question) => {
    const ids = question.options.map(option => option.id)
    return [question.id, question.shuffleOptions ? shuffled(ids, random) : ids]
  }))

  return {
    fingerprint: quizFingerprint(quiz),
    settings,
    questionIds: picked.map(question => question.id),
    optionOrder,
    answers: {},
    currentIndex: 0,
    startedAt: now.toISOString(),
    finishedAt: null
  }
}

/** FNV-1a hash of the questions: any change to a question, option or answer gives a new fingerprint. */
export function quizFingerprint(quiz: Quiz) {
  const source = JSON.stringify(quiz.questions)
  let hash = 0x811c9dc5
  for (let index = 0; index < source.length; index++) {
    hash ^= source.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(16).padStart(8, '0')
}

/** The id of the one right option; the schema guarantees there is exactly one. */
export function rightOptionId(question: QuizQuestion) {
  const right = question.options.find(option => option.correct)
  if (!right) throw new Error(`Question ${question.id} has no right option`)
  return right.id
}

/** The run's questions in run order; a question missing from the quiz means the run is stale and fails loudly. */
export function runQuestions({ quiz, run }: { quiz: Quiz, run: QuizRun }) {
  const byId = new Map(quiz.questions.map(question => [question.id, question]))
  return run.questionIds.map((id) => {
    const question = byId.get(id)
    if (!question) throw new Error(`Question ${id} is not in quiz ${quiz.slug}`)
    return question
  })
}

export interface QuizScoreLine {
  id: string
  correct: number
  total: number
}

/** Right answers in total, per level and per topic; topics are sorted weakest first, then by size. */
export function scoreRun({ quiz, run }: { quiz: Quiz, run: QuizRun }) {
  const questions = runQuestions({ quiz, run })
  const isRight = (question: QuizQuestion) => run.answers[question.id] === rightOptionId(question)
  const scoreOf = (id: string, items: QuizQuestion[]): QuizScoreLine => ({ id, correct: items.filter(isRight).length, total: items.length })

  const byLevel = quizLevels
    .map(level => scoreOf(level, questions.filter(question => question.level === level)))
    .filter(line => line.total > 0)
  const topicIds = [...new Set(questions.flatMap(question => question.topics))]
  const byTopic = topicIds
    .map(topic => scoreOf(topic, questions.filter(question => question.topics.includes(topic))))
    .sort((first, second) => first.correct / first.total - second.correct / second.total || second.total - first.total)

  return {
    correct: questions.filter(isRight).length,
    total: questions.length,
    byLevel,
    byTopic,
    answers: questions.map(question => ({ question, chosenId: run.answers[question.id] ?? null, isRight: isRight(question) }))
  }
}

/** One piece of a text with `inline code`: rendered as text or as a `<code>` element, never as HTML. */
export interface InlinePart {
  isCode: boolean
  text: string
}

/** Splits a text at backticks; odd pieces are code. The schema guarantees the backticks come in pairs. */
export function splitInlineCode(text: string): InlinePart[] {
  return text.split('`')
    .map((piece, index) => ({ isCode: index % 2 === 1, text: piece }))
    .filter(part => part.text.length > 0)
}

/** Library names for the "Checked on" line; unknown keys are shown as written. */
const libraryNames: Record<string, string> = { 'vue': 'Vue', 'pinia': 'Pinia', 'typescript': 'TypeScript', 'vue-router': 'Vue Router', '@vue/test-utils': 'Vue Test Utils' }

/** "Vue 3.5.44, Pinia 3.0.4" */
export function formatVerifiedWith(verifiedWith: Record<string, string>) {
  return Object.entries(verifiedWith).map(([library, version]) => `${libraryNames[library] ?? library} ${version}`).join(', ')
}

/** The text an option shows: its code, or its prose in the given language. */
export function optionLabel({ option, locale }: { option: QuizQuestion['options'][number], locale: QuizLocale }) {
  return option.code ?? option.text?.[locale] ?? ''
}

/**
 * The results file: only what happened in the run, with full texts so it stays readable after the questions change.
 * Texts are in the language the quiz was taken in.
 */
export function buildResultsExport({ quiz, run, locale }: { quiz: Quiz, run: QuizRun, locale: QuizLocale }) {
  const score = scoreRun({ quiz, run })
  return {
    quiz: quiz.title[locale],
    date: run.finishedAt ?? run.startedAt,
    levels: run.settings.levels,
    score: { correct: score.correct, total: score.total },
    questions: score.answers.map(({ question, chosenId, isRight }) => {
      const textOf = (id: string | null) => {
        const option = question.options.find(candidate => candidate.id === id)
        return option ? optionLabel({ option, locale }) : null
      }
      return {
        id: `${quiz.slug}/${question.id}`,
        level: question.level,
        topics: question.topics,
        question: question.question[locale],
        code: question.code.map(file => `// ${file.file}\n${file.source}`).join('\n\n'),
        options: (run.optionOrder[question.id] ?? []).map(textOf),
        answer: textOf(chosenId),
        correctAnswer: textOf(rightOptionId(question)),
        isCorrect: isRight,
        explanation: question.explanation[locale],
        docs: question.docs.map(link => link.url)
      }
    })
  }
}
