import { expect, test } from 'vitest'
import { rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'trigger-needs-await'

test('without await the assertion still sees Count: 0, so the test fails', () => {
  const { passed, output } = runQuestionSpecs({ id })

  expect(passed, output).toBe(false)
  expect(output).toContain('expected \'Count: 0\' to be \'Count: 1\'')
  expect(rightOptionOf(id)).toBe('no')
})

test('with await on trigger() the same test passes', () => {
  const { passed, output } = runQuestionSpecs({
    id,
    variant: 'awaited',
    replacements: [{ file: 'Counter.spec.js', from: '  wrapper.get(\'button\').trigger(\'click\')', to: '  await wrapper.get(\'button\').trigger(\'click\')' }]
  })

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
})
