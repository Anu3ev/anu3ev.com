import { expect, test } from 'vitest'
import { optionText, rightOptionOf, TYPE_CHECK_TIMEOUT, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'template-expression-type-cast'

/** Type-checks the component with one option's expression in the template. */
function checkExpression(optionId: string) {
  return typeCheckFolder(writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'PriceValue.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  }))
}

test('an as cast inside the template type-checks', () => {
  const { output, status } = checkExpression('as-cast')

  expect(output).toBe('')
  expect(status).toBe(0)
  expect(rightOptionOf(id)).toBe('as-cast')
}, TYPE_CHECK_TIMEOUT)

test('price.toFixed(2) is an error because price could be a string', () => {
  const { output, status } = checkExpression('no-cast')

  expect(status).not.toBe(0)
  expect(output).toContain('toFixed')
  expect(output).toContain('string')
}, TYPE_CHECK_TIMEOUT)
