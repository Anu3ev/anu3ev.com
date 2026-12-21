import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'interpolation-accepts-only-expressions'

/** Writes the component with one option inside the paragraph and imports it, which compiles the template. */
function importWithOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'StatusText.vue', from: '<!-- ??? -->', to: optionText({ id, optionId }) }]
  })
  return importGeneratedFile<{ default: object }>(folder, 'StatusText.vue')
}

test('a ternary is one expression and renders Yes', async () => {
  const { default: StatusText } = await importWithOption('ternary')

  expect(mount(StatusText).get('p').text()).toBe('Yes')
  expect(rightOptionOf(id)).toBe('ternary')
})

test.each(['if-statement', 'var-declaration'])('%s is a statement, so the template does not compile', async (optionId) => {
  await expect(importWithOption(optionId)).rejects.toThrow(/Error parsing JavaScript expression/)
})
