import { expect, test } from 'vitest'
import { rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'to-throw-needs-function'

test('parsePrice() throws before expect() runs, so the test fails with Invalid price', () => {
  const { passed, output } = runQuestionSpecs({ id })

  expect(passed, output).toBe(false)
  expect(output).toContain('Error: Invalid price')
  expect(rightOptionOf(id)).toBe('fails-thrown-before-expect')
})

test('wrapping the call in a function lets toThrow() catch the error', () => {
  const { passed, output } = runQuestionSpecs({
    id,
    variant: 'wrapped-in-function',
    replacements: [{ file: 'price.spec.js', from: 'expect(parsePrice(\'abc\'))', to: 'expect(() => parsePrice(\'abc\'))' }]
  })

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
})
