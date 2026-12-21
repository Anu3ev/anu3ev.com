import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'inject-nearest-provider-over-app-provide'

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
})

afterEach(() => {
  vi.restoreAllMocks()
})

test('main.js mounts the app, and ThemeLabel shows dark from SettingsPanel, not light from the app', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')

  expect(document.querySelector('span')?.textContent).toBe('dark')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('dark')
})

test('the app-level light is used only when no component provides theme', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'without-component-provide',
    replacements: [{ file: 'SettingsPanel.vue', from: 'provide(\'theme\', \'dark\')', to: '' }]
  })

  await importGeneratedFile(folder, 'main.js')

  expect(document.querySelector('span')?.textContent).toBe('light')
  expect(document.querySelectorAll('span')).toHaveLength(1)
})
