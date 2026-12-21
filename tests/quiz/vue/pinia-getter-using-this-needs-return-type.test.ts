import { expect, test } from 'vitest'
import { rightOptionOf, TYPE_CHECK_TIMEOUT, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-getter-using-this-needs-return-type'

test('a getter that reads this without a return type fails strict type checking', () => {
  const { output, status } = typeCheckFolder(writeQuestionFiles({ id }))

  expect(status).not.toBe(0)
  // line 8 is `return this.doubleCount + 1`: without a return type, `this` is not typed as the store
  expect(output).toContain('stores/counter.ts(8,')
  expect(output).toContain('error TS')
  expect(rightOptionOf(id)).toBe('no')
}, TYPE_CHECK_TIMEOUT)

test('the same getter with an explicit return type passes', () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'return-type',
    replacements: [{ file: 'stores/counter.ts', from: 'doublePlusOne() {', to: 'doublePlusOne(): number {' }]
  })
  const { output, status } = typeCheckFolder(folder)

  expect(output).toBe('')
  expect(status).toBe(0)
}, TYPE_CHECK_TIMEOUT)
