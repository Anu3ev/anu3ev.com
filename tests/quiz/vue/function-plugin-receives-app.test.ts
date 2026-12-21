import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'function-plugin-receives-app'

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

test('a plain function plugin registers BaseButton globally', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')

  expect(document.querySelector('#app button.base-button')?.textContent?.trim()).toBe('Save')
  expect(warn.mock.calls.flat().join(' ')).not.toContain('Failed to resolve component')
  expect(rightOptionOf(id)).toBe('yes')
})
