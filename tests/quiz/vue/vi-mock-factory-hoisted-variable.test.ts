import { expect, test } from 'vitest'
import { rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'vi-mock-factory-hoisted-variable'

test('the hoisted factory reads fakePrice before it is defined, so the file fails before the test runs', () => {
  const { passed, output } = runQuestionSpecs({ id })

  expect(passed, output).toBe(false)
  expect(output).toContain('Cannot access \'fakePrice\' before initialization')
  expect(output).toContain('no tests')
  expect(rightOptionOf(id)).toBe('fails-before-init')
})

test('creating fakePrice with vi.hoisted() makes the same test pass', () => {
  const { passed, output } = runQuestionSpecs({
    id,
    variant: 'hoisted-variable',
    replacements: [{ file: 'cart.spec.js', from: 'const fakePrice = 5', to: 'const { fakePrice } = vi.hoisted(() => ({ fakePrice: 5 }))' }]
  })

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
})
