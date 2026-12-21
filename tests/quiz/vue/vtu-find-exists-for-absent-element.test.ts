import { expect, test } from 'vitest'
import { optionText, rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'vtu-find-exists-for-absent-element'

/** Runs the question's `LoginForm.test.js` with one option's assertion at the placeholder. */
function runWithOption(optionId: string) {
  return runQuestionSpecs({
    id,
    variant: optionId,
    replacements: [{ file: 'LoginForm.test.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
}

test('find().exists() is false for the element that is not rendered, so the test passes', () => {
  const { passed, output } = runWithOption('find-exists')

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
  expect(rightOptionOf(id)).toBe('find-exists')
})

test.each(['get-exists', 'get-undefined'])('get() throws when nothing matches, so option %s fails', (optionId) => {
  const { passed, output } = runWithOption(optionId)

  expect(passed).toBe(false)
  expect(output).toContain('Unable to get [data-test="error"]')
})

test('find() returns an empty wrapper, not null, so toBeNull() fails', () => {
  const { passed, output } = runWithOption('find-null')

  expect(passed).toBe(false)
  // Printing the empty wrapper for the failure message throws this error, which shows find() returned a wrapper.
  expect(output).toContain('on an empty DOMWrapper')
})
