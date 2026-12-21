import { expect, test } from 'vitest'
import { rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'mock-calls-stored-by-reference'

test('the mock keeps the cart object itself, so the assertion sees Milk and fails', () => {
  const { passed, output } = runQuestionSpecs({ id })

  expect(passed, output).toBe(false)
  expect(output).toContain('"Milk"')
  expect(rightOptionOf(id)).toBe('no')
})

test('the stored argument matches the cart as it is after the push', () => {
  const { passed, output } = runQuestionSpecs({
    id,
    variant: 'changed-cart',
    replacements: [{ file: 'cart.spec.js', from: 'toHaveBeenCalledWith({ items: [] })', to: 'toHaveBeenCalledWith({ items: [\'Milk\'] })' }]
  })

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
})
