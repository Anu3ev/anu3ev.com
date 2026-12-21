import { expect, test } from 'vitest'
import { optionText, rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'teleport-test-get-component'

/** Runs the question's `NewsletterBar.test.js` with one option's expression at the placeholder. */
function runWithOption(optionId: string) {
  return runQuestionSpecs({
    id,
    variant: optionId,
    replacements: [{ file: 'NewsletterBar.test.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
}

test('getComponent searches the virtual DOM, so it finds the teleported input', () => {
  const { passed, output } = runWithOption('get-component')

  expect(passed, output).toBe(true)
  expect(rightOptionOf(id)).toBe('get-component')
})

test('DOM queries on the wrapper miss the input that moved to body', () => {
  const findInput = runWithOption('find-input')
  const getNavInput = runWithOption('get-nav-input')
  const findNavThenInput = runWithOption('find-nav-then-input')

  expect(findInput.passed).toBe(false)
  expect(findInput.output).toContain('Cannot call setValue on an empty DOMWrapper')
  expect(getNavInput.passed).toBe(false)
  expect(getNavInput.output).toContain('Unable to get nav input')
  expect(findNavThenInput.passed).toBe(false)
  expect(findNavThenInput.output).toContain('Cannot call setValue on an empty DOMWrapper')
})
