import { describe, expect, it } from 'vitest'
import {
  availableSizes,
  buildResultsExport,
  createRun,
  formatVerifiedWith,
  levelsWithQuestions,
  optionLabel,
  quizFingerprint,
  rightOptionId,
  runQuestions,
  scoreRun,
  shuffled,
  splitInlineCode,
  type QuizRun
} from '../../../shared/quiz/run'
import type { Quiz, QuizLevel, QuizQuestion } from '../../../shared/quiz/schema'

/** A yes/no question of the given level and topics; `no` is right. */
function yesNoQuestion({ id, level, topics }: { id: string, level: QuizLevel, topics: string[] }): QuizQuestion {
  return {
    id,
    level,
    topics,
    verifiedWith: { vue: '3.5.44' },
    docs: [{ url: 'https://vuejs.org/guide/', title: { en: 'Guide', ru: 'Руководство' } }],
    question: { en: `Does ${id} work?`, ru: `Работает ли ${id}?` },
    code: [],
    shuffleOptions: false,
    options: [
      { id: 'yes', text: { en: 'Yes', ru: 'Да' }, correct: false },
      { id: 'no', text: { en: 'No', ru: 'Нет' }, correct: true }
    ],
    explanation: { en: 'Because.', ru: 'Потому что.' }
  }
}

/** A four-option question whose right option is code. */
function codeQuestion({ id, level }: { id: string, level: QuizLevel }): QuizQuestion {
  return {
    ...yesNoQuestion({ id, level, topics: ['props'] }),
    shuffleOptions: true,
    options: ['a', 'b', 'c', 'd'].map(optionId => ({ id: optionId, code: `value-${optionId}`, correct: optionId === 'c' }))
  }
}

const quiz: Quiz = {
  schemaVersion: 1,
  slug: 'vue',
  technology: 'Vue',
  title: { en: 'Vue.js quiz', ru: 'Квиз по Vue.js' },
  description: { en: 'Questions.', ru: 'Вопросы.' },
  topics: [
    { id: 'watchers', title: { en: 'Watchers', ru: 'Вотчеры' } },
    { id: 'props', title: { en: 'Props', ru: 'Пропсы' } }
  ],
  questions: [
    yesNoQuestion({ id: 'junior-one', level: 'junior', topics: ['watchers'] }),
    yesNoQuestion({ id: 'junior-two', level: 'junior', topics: ['watchers', 'props'] }),
    codeQuestion({ id: 'senior-one', level: 'senior' })
  ]
}

/** A finished run over every question in file order with the given answers. */
function runWith(answers: Record<string, string>): QuizRun {
  return {
    fingerprint: quizFingerprint(quiz),
    settings: { levels: ['junior', 'senior'], count: 'all', reveal: 'instant' },
    questionIds: quiz.questions.map(question => question.id),
    optionOrder: { 'junior-one': ['yes', 'no'], 'junior-two': ['yes', 'no'], 'senior-one': ['d', 'c', 'b', 'a'] },
    answers,
    currentIndex: 2,
    startedAt: '2026-12-22T10:00:00.000Z',
    finishedAt: '2026-12-22T10:10:00.000Z'
  }
}

describe('start screen counts', () => {
  it('offers only sizes smaller than the questions available', () => {
    expect(availableSizes(5)).toEqual([])
    expect(availableSizes(10)).toEqual([])
    expect(availableSizes(15)).toEqual([10])
    expect(availableSizes(30)).toEqual([10, 20])
    expect(availableSizes(45)).toEqual([10, 20, 30])
  })

  it('offers only levels that have questions', () => {
    expect(levelsWithQuestions(quiz)).toEqual(['junior', 'senior'])
  })
})

describe('creating a run', () => {
  it('picks the asked number of questions from the chosen levels only', () => {
    const run = createRun({ quiz, settings: { levels: ['junior'], count: 10, reveal: 'end' }, random: () => 0 })

    expect(run.questionIds.sort()).toEqual(['junior-one', 'junior-two'])
    expect(run.answers).toEqual({})
    expect(run.fingerprint).toBe(quizFingerprint(quiz))
  })

  it('keeps yes/no options in order and shuffles the others', () => {
    const run = createRun({ quiz, settings: { levels: ['junior', 'senior'], count: 'all', reveal: 'instant' }, random: () => 0 })

    expect(run.optionOrder['junior-one']).toEqual(['yes', 'no'])
    expect(run.optionOrder['senior-one']).toEqual(['b', 'c', 'd', 'a'])
    expect(run.questionIds).toHaveLength(3)
  })

  it('shuffles a copy and keeps every item', () => {
    const source = [1, 2, 3, 4]
    const result = shuffled(source, () => 0.5)

    expect(result.sort()).toEqual([1, 2, 3, 4])
    expect(source).toEqual([1, 2, 3, 4])
  })

  it('changes the fingerprint when any answer key changes', () => {
    const changed: Quiz = { ...quiz, questions: quiz.questions.map(question => question.id === 'junior-one' ? { ...question, options: question.options.map(option => ({ ...option, correct: !option.correct })) } : question) }

    expect(quizFingerprint(changed)).not.toBe(quizFingerprint(quiz))
    expect(quizFingerprint({ ...quiz })).toBe(quizFingerprint(quiz))
  })
})

describe('scoring', () => {
  it('counts right answers in total, per level and per topic, weakest topic first', () => {
    const score = scoreRun({ quiz, run: runWith({ 'junior-one': 'no', 'junior-two': 'yes', 'senior-one': 'c' }) })

    expect(score.correct).toBe(2)
    expect(score.total).toBe(3)
    expect(score.byLevel).toEqual([{ id: 'junior', correct: 1, total: 2 }, { id: 'senior', correct: 1, total: 1 }])
    expect(score.byTopic.map(line => line.id)).toEqual(['watchers', 'props'])
  })

  it('counts a question without an answer as wrong', () => {
    const score = scoreRun({ quiz, run: runWith({ 'junior-one': 'no' }) })

    expect(score.correct).toBe(1)
    expect(score.answers.find(answer => answer.question.id === 'senior-one')).toMatchObject({ chosenId: null, isRight: false })
  })

  it('fails loudly on a run that names a question the quiz no longer has', () => {
    const stale = { ...runWith({}), questionIds: ['gone'] }

    expect(() => runQuestions({ quiz, run: stale })).toThrow('Question gone is not in quiz vue')
    expect(() => rightOptionId({ ...codeQuestion({ id: 'broken', level: 'senior' }), options: [] })).toThrow('has no right option')
  })
})

describe('results export', () => {
  it('keeps full texts in the quiz language, so the file stays readable after the questions change', () => {
    const exported = buildResultsExport({ quiz, run: runWith({ 'junior-one': 'yes', 'senior-one': 'c' }), locale: 'ru' })

    expect(exported).toMatchObject({ quiz: 'Квиз по Vue.js', date: '2026-12-22T10:10:00.000Z', levels: ['junior', 'senior'], score: { correct: 1, total: 3 } })
    expect(exported.questions[0]).toMatchObject({ id: 'vue/junior-one', question: 'Работает ли junior-one?', options: ['Да', 'Нет'], answer: 'Да', correctAnswer: 'Нет', isCorrect: false })
    expect(exported.questions[2]).toMatchObject({ options: ['value-d', 'value-c', 'value-b', 'value-a'], answer: 'value-c', isCorrect: true })
    expect(exported.questions[1]).toMatchObject({ answer: null, isCorrect: false })
  })
})

describe('texts', () => {
  it('splits inline code at backticks without producing HTML', () => {
    expect(splitInlineCode('Use `ref()` or `<b>`.')).toEqual([
      { isCode: false, text: 'Use ' },
      { isCode: true, text: 'ref()' },
      { isCode: false, text: ' or ' },
      { isCode: true, text: '<b>' },
      { isCode: false, text: '.' }
    ])
    expect(splitInlineCode('No code')).toEqual([{ isCode: false, text: 'No code' }])
  })

  it('names the checked versions and option labels', () => {
    expect(formatVerifiedWith({ 'vue': '3.5.44', 'pinia': '3.0.4', '@vue/test-utils': '2.6.0', 'other-lib': '1.0.0' })).toBe('Vue 3.5.44, Pinia 3.0.4, Vue Test Utils 2.6.0, other-lib 1.0.0')
    expect(optionLabel({ option: { id: 'c', code: 'value-c', correct: true }, locale: 'ru' })).toBe('value-c')
    expect(optionLabel({ option: { id: 'yes', text: { en: 'Yes', ru: 'Да' }, correct: false }, locale: 'ru' })).toBe('Да')
  })
})
