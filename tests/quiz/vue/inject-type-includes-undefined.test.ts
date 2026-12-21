import { expect, test } from 'vitest'
import { optionText, rightOptionOf, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'inject-type-includes-undefined'
const isExactType = 'export type IsExact<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false\n'

/** Type-checks `ThemeButton.vue` with a line that claims `theme` has exactly the option's type. */
function checkThemeTypeIs(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    extraFiles: { 'is-exact.ts': isExactType },
    replacements: [
      { file: 'ThemeButton.vue', from: 'import { ThemeKey } from \'./keys\'', to: 'import { ThemeKey } from \'./keys\'\nimport type { IsExact } from \'./is-exact\'' },
      { file: 'ThemeButton.vue', from: 'const theme = inject(ThemeKey)', to: `const theme = inject(ThemeKey)\nconst typeCheck: IsExact<typeof theme, ${optionText({ id, optionId })}> = true` }
    ]
  })

  return typeCheckFolder(folder)
}

test('inject(key) without a default has the type of the key value plus undefined', () => {
  expect(checkThemeTypeIs('theme-or-undefined')).toEqual({ output: '', status: 0 })
  expect(rightOptionOf(id)).toBe('theme-or-undefined')
})

test.each(['theme', 'injection-key', 'unknown'])('the type is not the %s option', (optionId) => {
  const typeCheck = checkThemeTypeIs(optionId)

  expect(typeCheck.status).not.toBe(0)
  expect(typeCheck.output).toContain('ThemeButton.vue(7,7): error TS2322: Type \'true\' is not assignable to type \'false\'.')
})
