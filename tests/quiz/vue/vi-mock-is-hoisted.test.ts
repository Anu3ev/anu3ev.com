import { expect, test } from 'vitest'
import { optionText, rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'vi-mock-is-hoisted'

/**
 * Runs the question's `price.test.js` with one option's value at the placeholder.
 * Hoisting is done by Vitest's transform of a test file, so it can't be shown inside this test.
 */
function runWithOption(optionId: string) {
  return runQuestionSpecs({
    id,
    variant: optionId,
    replacements: [{ file: 'price.test.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
}

test('vi.mock written after the test is hoisted, so the test passes with 0 and no error', () => {
  const { passed, output } = runWithOption('zero')

  expect(passed, output).toBe(true)
  expect(output).not.toContain('Error')
  expect(rightOptionOf(id)).toBe('zero')
})

test('the real value and the automock value both fail, because getPrice() returns the factory value 0', () => {
  const realPrice = runWithOption('one-hundred')
  const automock = runWithOption('undefined')

  expect(realPrice.passed).toBe(false)
  expect(realPrice.output).toMatch(/expected \+?0 to be 100/)
  expect(automock.passed).toBe(false)
  expect(automock.output).toMatch(/expected \+?0 to be undefined/)
})
