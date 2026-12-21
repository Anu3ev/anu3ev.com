import vueQuiz from '../../content/quizzes/vue.json' with { type: 'json' }
import type { Quiz } from './schema'

/**
 * Every published quiz, in the order the quizzes page lists them. A new topic is one more JSON file here.
 * The files are checked against `quizSchema` by `pnpm check:content` and the unit tests; a JSON import types
 * enum fields such as `level` as plain strings, so the one cast to `Quiz` happens here, after that check.
 */
export const quizzes: readonly Quiz[] = [vueQuiz as Quiz]

/** The quiz with this slug, or `undefined` for an unknown address. */
export function findQuiz(slug: string) {
  return quizzes.find(quiz => quiz.slug === slug)
}
