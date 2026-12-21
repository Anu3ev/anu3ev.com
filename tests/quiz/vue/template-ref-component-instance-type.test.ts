import { expect, test } from 'vitest'
import { optionText, rightOptionOf, TYPE_CHECK_TIMEOUT, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'template-ref-component-instance-type'

/** Writes `SearchPage.vue` with one option's type argument and type-checks both components with strict vue-tsc. */
function typeCheckWithTypeArgument(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'SearchPage.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })

  return typeCheckFolder(folder)
}

test('InstanceType<typeof SearchBox> includes the exposed focusInput and passes the type check', () => {
  const { output, status } = typeCheckWithTypeArgument('instance-type-of-typeof')

  expect(output).toBe('')
  expect(status).toBe(0)
  expect(rightOptionOf(id)).toBe('instance-type-of-typeof')
}, TYPE_CHECK_TIMEOUT)

test.each([
  ['html-element', 'Property \'focusInput\' does not exist on type \'HTMLElement\''],
  ['public-instance', 'Property \'focusInput\' does not exist on type \'ComponentPublicInstance\''],
  ['instance-type-of-value', '\'SearchBox\' refers to a value, but is being used as a type here']
])('option %s fails with: %s', (optionId, expectedError) => {
  const { output, status } = typeCheckWithTypeArgument(optionId)

  expect(status).not.toBe(0)
  expect(output).toContain(expectedError)
}, TYPE_CHECK_TIMEOUT)
