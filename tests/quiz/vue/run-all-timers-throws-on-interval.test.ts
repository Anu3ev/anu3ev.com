import { expect, test } from 'vitest'
import { rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'run-all-timers-throws-on-interval'

test('runAllTimers() with an endless interval throws after 10 000 timers', () => {
  const { passed, output } = runQuestionSpecs({ id })

  expect(passed, output).toBe(false)
  expect(output).toContain('Aborting after running 10000 timers')
  expect(rightOptionOf(id)).toBe('throws-loop-limit')
})

test('advanceTimersByTime(1000) runs the interval once, and the page shows Seconds: 1', () => {
  const { passed, output } = runQuestionSpecs({
    id,
    variant: 'advance-one-second',
    replacements: [{ file: 'Clock.spec.js', from: 'vi.runAllTimers()', to: 'vi.advanceTimersByTime(1000)' }]
  })

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
})
