import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'inject-function-default-needs-factory-flag'

afterEach(() => {
  vi.restoreAllMocks()
})

test('without the third argument the function itself is the default value', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  mount(App)

  expect(log).toHaveBeenCalledExactlyOnceWith('function')
  expect(rightOptionOf(id)).toBe('function')
})

test('with true as the third argument Vue calls the factory and injects a string', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'factory-flag',
    replacements: [{ file: 'ThemeLabel.vue', from: 'inject(\'theme\', () => \'light\')', to: 'inject(\'theme\', () => \'light\', true)' }]
  })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  mount(App)

  expect(log).toHaveBeenCalledExactlyOnceWith('string')
  expect(log).not.toHaveBeenCalledWith('function')
})
