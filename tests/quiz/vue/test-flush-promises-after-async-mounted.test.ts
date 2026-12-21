import { expect, test } from 'vitest'
import { optionText, rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'test-flush-promises-after-async-mounted'

/** Runs the question's `UserGreeting.test.js` with `line` at the placeholder. */
function runWithLine({ variant, line }: { variant: string, line: string }) {
  return runQuestionSpecs({
    id,
    variant,
    replacements: [{ file: 'UserGreeting.test.js', from: '/* ??? */', to: line }]
  })
}

test('await flushPromises() lets the resolved API result reach the DOM', () => {
  const { passed, output } = runWithLine({ variant: 'flush-promises', line: optionText({ id, optionId: 'flush-promises' }) })

  expect(passed, output).toBe(true)
  expect(rightOptionOf(id)).toBe('flush-promises')
})

test('nextTick, $forceUpdate and no line all leave the test looking at Loading', () => {
  const nextTick = runWithLine({ variant: 'next-tick', line: optionText({ id, optionId: 'next-tick' }) })
  const forceUpdate = runWithLine({ variant: 'force-update', line: optionText({ id, optionId: 'force-update' }) })
  const noLine = runWithLine({ variant: 'no-line', line: '' })

  for (const run of [nextTick, forceUpdate, noLine]) {
    expect(run.passed).toBe(false)
    expect(run.output).toContain('expected \'Loading\' to be \'Hello, Ann\'')
  }
})
