import { expect, test } from 'vitest'
import { TYPE_CHECK_TIMEOUT, optionText, rightOptionOf, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'injection-key-types-provide-value'

/** Type-checks `ThemeProvider.vue` with one option's `provide()` call at the placeholder. */
function typeCheckOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'ThemeProvider.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })

  return typeCheckFolder(folder)
}

test('provide() with InjectionKey<string> accepts a string', () => {
  const { output, status } = typeCheckOption('string-value')

  expect(output).toBe('')
  expect(status).toBe(0)
  expect(rightOptionOf(id)).toBe('string-value')
}, TYPE_CHECK_TIMEOUT)

test('a ref, a number and null do not match the key type', () => {
  for (const optionId of ['ref-value', 'number-value', 'null-value']) {
    const { output, status } = typeCheckOption(optionId)

    expect(status, optionId).not.toBe(0)
    expect(output, optionId).toContain('is not assignable to parameter of type \'string\'')
  }
}, TYPE_CHECK_TIMEOUT * 3)
