import { expect, test } from 'vitest'
import { optionText, rightOptionOf, TYPE_CHECK_TIMEOUT, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'define-emits-named-tuple-types-payload'

/** Type-checks the picker with one option's argument in place of the placeholder. */
function checkEmitArgument(optionId: string) {
  return typeCheckFolder(writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'QuantityPicker.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  }))
}

test('change: [quantity: number] accepts one number argument', () => {
  const { output, status } = checkEmitArgument('number')

  expect(output).toBe('')
  expect(status).toBe(0)
  expect(rightOptionOf(id)).toBe('number')
}, TYPE_CHECK_TIMEOUT)

test('a string or an array argument is a type error', () => {
  const stringArgument = checkEmitArgument('string')
  const arrayArgument = checkEmitArgument('array')

  expect(stringArgument.status).not.toBe(0)
  expect(stringArgument.output).toContain('not assignable to parameter of type \'number\'')
  expect(arrayArgument.status).not.toBe(0)
  expect(arrayArgument.output).toContain('not assignable to parameter of type \'number\'')
}, TYPE_CHECK_TIMEOUT * 2)
