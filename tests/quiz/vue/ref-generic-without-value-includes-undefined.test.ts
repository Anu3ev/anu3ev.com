import { expect, test } from 'vitest'
import { TYPE_CHECK_TIMEOUT, rightOptionOf, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'ref-generic-without-value-includes-undefined'

/** Resolves to `true` only when the two types are exactly the same. */
const isExactSource = `export type IsExact<Actual, Expected> =
  (<Probe>() => Probe extends Actual ? 1 : 2) extends (<Probe>() => Probe extends Expected ? 1 : 2) ? true : false
`

/** Writes `PageCounter.vue` with type checks after the ref and runs `vue-tsc` on it. */
function typeCheckWithChecks({ variant, checks }: { variant: string, checks: string }) {
  const folder = writeQuestionFiles({
    id,
    variant,
    replacements: [
      { file: 'PageCounter.vue', from: 'import { ref } from \'vue\'', to: 'import { ref } from \'vue\'\nimport type { IsExact } from \'./isExact\'' },
      { file: 'PageCounter.vue', from: 'const pageCount = ref<number>()', to: `const pageCount = ref<number>()\n${checks}` }
    ],
    extraFiles: { 'isExact.ts': isExactSource }
  })

  return typeCheckFolder(folder)
}

test('pageCount.value is exactly number | undefined, not number, number | null or any', () => {
  const { output, status } = typeCheckWithChecks({
    variant: 'exact-checks',
    checks: `const isNumberOrUndefined: IsExact<typeof pageCount.value, number | undefined> = true
const isNumber: IsExact<typeof pageCount.value, number> = false
const isNumberOrNull: IsExact<typeof pageCount.value, number | null> = false
const isAny: IsExact<typeof pageCount.value, any> = false`
  })

  expect(output).toBe('')
  expect(status).toBe(0)
  expect(rightOptionOf(id)).toBe('number-or-undefined')
}, TYPE_CHECK_TIMEOUT)

test('claiming the type is plain number fails the type check', () => {
  const { output, status } = typeCheckWithChecks({
    variant: 'plain-number',
    checks: 'const isNumber: IsExact<typeof pageCount.value, number> = true'
  })

  expect(status).not.toBe(0)
  expect(output).toContain('Type \'true\' is not assignable to type \'false\'')
}, TYPE_CHECK_TIMEOUT)
