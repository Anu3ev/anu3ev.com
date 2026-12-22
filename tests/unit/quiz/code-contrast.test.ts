import { readFileSync } from 'node:fs'
import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import { describe, expect, it } from 'vitest'
import { quizCodeThemes } from '../../../shared/quiz/code-themes'
import { quizSchema } from '../../../shared/quiz/schema'

/** Shiki grammar names for the quiz's code languages, as in `useCodeHighlighter`. */
const grammarByLanguage = { 'vue': 'vue', 'vue-html': 'vue-html', 'js': 'javascript', 'ts': 'typescript' } as const

/** The code background of each site theme: `--surface` in the dark `:root` block and in the light block of main.css. */
function codeBackgrounds() {
  const css = readFileSync('app/assets/css/main.css', 'utf8')
  const dark = css.match(/^:root \{[^}]*?--surface: (#[0-9a-f]{6});/m)?.[1]
  const light = css.match(/^:root\[data-theme='light'\] \{[^}]*?--surface: (#[0-9a-f]{6});/m)?.[1]
  if (!dark || !light) throw new Error('main.css must define --surface for both themes')
  return { dark, light }
}

/** WCAG 2 contrast ratio of two `#rrggbb` colours. */
function contrastRatio(first: string, second: string) {
  const luminance = (hex: string) => [1, 3, 5]
    .map(start => Number.parseInt(hex.slice(start, start + 2), 16) / 255)
    .map(channel => channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    .reduce((sum, channel, index) => sum + channel * ([0.2126, 0.7152, 0.0722][index] ?? 0), 0)
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a) as [number, number]
  return (lighter + 0.05) / (darker + 0.05)
}

describe('quiz code colours', () => {
  it('reach 4.5:1 against the code background in both site themes, for every question', async () => {
    const files = quizSchema.parse(JSON.parse(readFileSync('content/quizzes/vue.json', 'utf8'))).questions.flatMap(question => question.code)
    const backgrounds = codeBackgrounds()
    const highlighter = await createHighlighterCore({
      themes: [import('shiki/themes/github-light-high-contrast.mjs'), import('shiki/themes/github-dark-default.mjs')],
      langs: [import('shiki/langs/vue.mjs'), import('shiki/langs/vue-html.mjs'), import('shiki/langs/javascript.mjs'), import('shiki/langs/typescript.mjs')],
      engine: createJavaScriptRegexEngine()
    })

    const failing = (['light', 'dark'] as const).flatMap((mode) => {
      const colours = new Set(files.flatMap(file => highlighter
        .codeToTokens(file.source, { lang: grammarByLanguage[file.lang], theme: quizCodeThemes[mode] })
        .tokens.flat()
        .filter(token => token.content.trim() && token.color)
        .map(token => (token.color ?? '').slice(0, 7).toLowerCase())))
      return [...colours]
        .filter(colour => contrastRatio(colour, backgrounds[mode]) < 4.5)
        .map(colour => `${mode} ${colour} ${contrastRatio(colour, backgrounds[mode]).toFixed(2)}`)
    })

    expect(files.length).toBeGreaterThan(0)
    expect(failing).toEqual([])
  }, 60_000)

  it('measures contrast the WCAG way', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1)
    expect(contrastRatio('#6a737d', '#181a1f')).toBeLessThan(4.5)
  })
})
