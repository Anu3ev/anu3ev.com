import vueQuiz from '../../content/quizzes/vue.json' with { type: 'json' }
import { quizSchema, type Quiz } from './schema'

/**
 * Every published quiz, in the order the quizzes page lists them. A new topic is one more JSON file here.
 * Each file is parsed with `quizSchema`, so a broken file fails the build and the prerender instead of a visitor's
 * page, and the types come from the schema rather than from a cast of the imported JSON.
 */
export const quizzes: readonly Quiz[] = [quizSchema.parse(vueQuiz)]

/** The quiz with this slug, or `undefined` for an unknown address. */
export function findQuiz(slug: string) {
  return quizzes.find(quiz => quiz.slug === slug)
}
