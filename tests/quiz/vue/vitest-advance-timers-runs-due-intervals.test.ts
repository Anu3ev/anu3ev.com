import { expect, test } from 'vitest'
import { optionText, rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'vitest-advance-timers-runs-due-intervals'

/** Runs the question's `reminders.test.js` with one option's number at the placeholder. */
function runWithOption(optionId: string) {
  return runQuestionSpecs({
    id,
    variant: optionId,
    replacements: [{ file: 'reminders.test.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
}

test('advancing 3500 ms runs a 1-second interval 3 times, so the test passes with 3', () => {
  const { passed, output } = runWithOption('three')

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
  expect(rightOptionOf(id)).toBe('three')
})

test.each(['zero', 'one', 'four'])('the test fails with the count of option %s', (optionId) => {
  const { passed, output } = runWithOption(optionId)

  expect(passed).toBe(false)
  expect(output).toContain('but got 3 times')
})
