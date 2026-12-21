import { expect, test } from 'vitest'
import { optionText, rightOptionOf, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'inject-default-removes-undefined'
const isExactType = 'export type IsExact<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false\n'

/** Type-checks `DateLabel.vue` with a line that claims `locale` has exactly the option's type. */
function checkLocaleTypeIs(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    extraFiles: { 'is-exact.ts': isExactType },
    replacements: [
      { file: 'DateLabel.vue', from: 'import { LocaleKey } from \'./keys\'', to: 'import { LocaleKey } from \'./keys\'\nimport type { IsExact } from \'./is-exact\'' },
      { file: 'DateLabel.vue', from: 'const locale = inject(LocaleKey, \'en\')', to: `const locale = inject(LocaleKey, 'en')\nconst typeCheck: IsExact<typeof locale, ${optionText({ id, optionId })}> = true` }
    ]
  })

  return typeCheckFolder(folder)
}

test('inject(key, default) has the type of the key value without undefined', () => {
  expect(checkLocaleTypeIs('string')).toEqual({ output: '', status: 0 })
  expect(rightOptionOf(id)).toBe('string')
})

test.each(['string-or-undefined', 'en-literal'])('the type is not the %s option', (optionId) => {
  const typeCheck = checkLocaleTypeIs(optionId)

  expect(typeCheck.status).not.toBe(0)
  expect(typeCheck.output).toContain('DateLabel.vue(7,7): error TS2322: Type \'true\' is not assignable to type \'false\'.')
})
