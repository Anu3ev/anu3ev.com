import { expect, test } from 'vitest'
import { rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'to-have-been-called-with-any-call'

test('toHaveBeenCalledWith passes because one of the calls was with Hello, Ann', () => {
  const { passed, output } = runQuestionSpecs({ id })

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
  expect(rightOptionOf(id)).toBe('yes')
})

test('toHaveBeenLastCalledWith checks only the last call, Hello, Bob, so it fails', () => {
  const { passed, output } = runQuestionSpecs({
    id,
    variant: 'last-call',
    replacements: [{ file: 'notify.spec.js', from: 'toHaveBeenCalledWith', to: 'toHaveBeenLastCalledWith' }]
  })

  expect(passed).toBe(false)
  expect(output).toContain('Hello, Bob')
})
