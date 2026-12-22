import type { HighlighterCore } from 'shiki/core'
import { quizCodeThemes } from '~~/shared/quiz/code-themes'
import type { QuizCodeFile } from '~~/shared/quiz/schema'

/** Shiki grammar names for the quiz's code languages. */
const grammarByLanguage: Record<QuizCodeFile['lang'], string> = { 'vue': 'vue', 'vue-html': 'vue-html', 'js': 'javascript', 'ts': 'typescript' }

let highlighterPromise: Promise<HighlighterCore> | undefined

/**
 * Loads Shiki once per page, in the browser, with only the quiz's grammars and two themes (about 150 KB gzip).
 * The JavaScript regex engine avoids downloading WebAssembly. Nothing loads until a question with code is shown.
 */
function loadHighlighter() {
  highlighterPromise ??= Promise.all([import('shiki/core'), import('shiki/engine/javascript')])
    .then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) => createHighlighterCore({
      themes: [import('shiki/themes/github-light-high-contrast.mjs'), import('shiki/themes/github-dark-default.mjs')],
      langs: [import('shiki/langs/vue.mjs'), import('shiki/langs/vue-html.mjs'), import('shiki/langs/javascript.mjs'), import('shiki/langs/typescript.mjs')],
      engine: createJavaScriptRegexEngine()
    }))
  return highlighterPromise
}

/**
 * Highlighted HTML for each code file, filled in after Shiki loads; until then (and if loading fails) it is `null`
 * and the component shows the plain code, so the page never waits for colours.
 * Both theme colours are written as CSS variables (`defaultColor: false`), and main.css picks one by `data-theme`.
 */
export function useCodeHighlighter(files: MaybeRefOrGetter<readonly QuizCodeFile[]>) {
  const highlighted = ref<(string | null)[]>([])

  watchEffect(async (onCleanup) => {
    const currentFiles = toValue(files)
    let isStale = false
    onCleanup(() => {
      isStale = true
    })
    highlighted.value = currentFiles.map(() => null)
    if (import.meta.server || currentFiles.length === 0) return

    const highlighter = await loadHighlighter().catch(() => null)
    if (isStale || !highlighter) return
    highlighted.value = currentFiles.map(file => highlighter.codeToHtml(file.source, {
      lang: grammarByLanguage[file.lang],
      themes: quizCodeThemes,
      defaultColor: false
    }))
  })

  return highlighted
}
