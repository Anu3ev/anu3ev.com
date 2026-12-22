/**
 * Shiki themes for quiz code, one per site theme. Both are chosen for contrast: every colour they give the quiz
 * code reaches 4.5:1 on the code background (`--surface` in main.css), which `tests/unit/quiz/code-contrast.test.ts`
 * checks. `github-dark` (comments 3.6:1) and `github-light` (orange 3.1:1) failed it.
 * `useCodeHighlighter` imports the same two theme files; a renamed theme must change both places.
 */
export const quizCodeThemes = { light: 'github-light-high-contrast', dark: 'github-dark-default' } as const
