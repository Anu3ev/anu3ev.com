import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { quizzes } from '../../../shared/quiz/registry'
import { quizSchema, type Quiz } from '../../../shared/quiz/schema'

const quizFiles = readdirSync('content/quizzes').filter(file => file.endsWith('.json'))
const parsedQuizzes = quizFiles.map(file => quizSchema.parse(JSON.parse(readFileSync(`content/quizzes/${file}`, 'utf8'))))

/** The installed version of a package, read from its own package.json. */
function installedVersion(name: string) {
  return (JSON.parse(readFileSync(`node_modules/${name}/package.json`, 'utf8')) as { version: string }).version
}

describe('quiz files', () => {
  it('match the schema and are all published', () => {
    expect(parsedQuizzes.length).toBeGreaterThan(0)
    expect(quizzes.map(quiz => quiz.slug).sort()).toEqual(parsedQuizzes.map(quiz => quiz.slug).sort())
  })

  it('name only installed library versions, so "Checked on" is what the answer tests ran on', () => {
    const stale = parsedQuizzes.flatMap(quiz => quiz.questions.flatMap(question => Object.entries(question.verifiedWith)
      .filter(([library, version]) => installedVersion(library) !== version)
      .map(([library, version]) => `${question.id}: ${library} ${version}`)))

    expect(stale).toEqual([])
    expect(installedVersion('vue')).toMatch(/^\d+\.\d+\.\d+$/)
  })

  it('have an answer test for every question', () => {
    const untested = parsedQuizzes.flatMap(quiz => quiz.questions
      .filter(question => !existsSync(`tests/quiz/${quiz.slug}/${question.id}.test.ts`))
      .map(question => question.id))

    expect(untested).toEqual([])
  })

  it('keep code free of tokens the build replaces, so the page shows the code as written', () => {
    // Nitro replaces `typeof window`, `process.env` and `import.meta.*` in every bundled module, the quiz JSON included.
    const replaced = /typeof (?:window|document)|process\.(?:env|server|client)|import\.meta\./
    const affected = parsedQuizzes.flatMap(quiz => quiz.questions.filter(question => question.code.some(file => replaced.test(file.source))).map(question => question.id))

    expect(affected).toEqual([])
    expect(replaced.test('const place = typeof window')).toBe(true)
  })

  it('never name an option by its letter, because options are shuffled', () => {
    const lettered = parsedQuizzes.flatMap(quiz => quiz.questions.filter(question => [question.explanation, ...question.options.flatMap(option => option.why ? [option.why] : [])]
      .some(text => /\boptions? [A-D]\b|\b[A-D] is (?:right|wrong|correct)\b/.test(text.en))).map(question => question.id))

    expect(lettered).toEqual([])
  })
})

describe('quiz schema', () => {
  const [firstQuiz] = parsedQuizzes as [Quiz]
  const [firstQuestion] = firstQuiz.questions as [Quiz['questions'][number]]
  const withQuestion = (question: Record<string, unknown>) => ({ ...firstQuiz, questions: [{ ...firstQuestion, ...question }] })

  it('rejects a question with two right options or none', () => {
    const allRight = firstQuestion.options.map(option => ({ ...option, correct: true }))

    expect(quizSchema.safeParse(withQuestion({ options: allRight })).success).toBe(false)
    expect(quizSchema.safeParse(withQuestion({ options: firstQuestion.options.map(option => ({ ...option, correct: false })) })).success).toBe(false)
  })

  it('rejects a text with one language, unpaired backticks or an unknown topic', () => {
    expect(quizSchema.safeParse(withQuestion({ question: { en: 'Only English' } })).success).toBe(false)
    expect(quizSchema.safeParse(withQuestion({ explanation: { en: 'One ` tick', ru: 'Одна ` кавычка' } })).success).toBe(false)
    expect(quizSchema.safeParse(withQuestion({ topics: ['not-a-topic'] })).success).toBe(false)
  })

  it('rejects repeated question ids and an option with both text and code', () => {
    const repeated = { ...firstQuiz, questions: [firstQuestion, firstQuestion] }
    const mixedOption = { id: 'mixed', text: { en: 'A', ru: 'А' }, code: 'a', correct: false }

    expect(quizSchema.safeParse(repeated).success).toBe(false)
    expect(quizSchema.safeParse(withQuestion({ options: [...firstQuestion.options, mixedOption] })).success).toBe(false)
  })
})
