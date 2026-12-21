import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'inject-symbol-key-must-be-shared'

const keyLine = 'const themeKey = Symbol(\'theme\')'
const sharedKeyImport = 'import { themeKey } from \'./keys.js\''

test('two Symbol() calls make two keys, so the child gets the default', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: ThemeProvider } = await importGeneratedFile<{ default: object }>(folder, 'ThemeProvider.vue')

  const paragraph = mount(ThemeProvider).get('p')

  expect(paragraph.text()).toBe('Theme: light')
  expect(rightOptionOf(id)).toBe('light')
})

test('a symbol exported from keys.js connects the provider and the child', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'shared-key',
    replacements: [
      { file: 'ThemeProvider.vue', from: keyLine, to: sharedKeyImport },
      { file: 'ThemeText.vue', from: keyLine, to: sharedKeyImport }
    ],
    extraFiles: { 'keys.js': 'export const themeKey = Symbol(\'theme\')' }
  })
  const { default: ThemeProvider } = await importGeneratedFile<{ default: object }>(folder, 'ThemeProvider.vue')

  const paragraph = mount(ThemeProvider).get('p')

  expect(paragraph.text()).toBe('Theme: dark')
  expect(paragraph.text()).not.toContain('light')
})
