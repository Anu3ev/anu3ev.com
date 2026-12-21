import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'app-use-and-component-return-app'

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

test('the use().component().mount() chain installs Pinia, registers BaseButton and renders it', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')

  expect(document.querySelector('#app button.base-button')?.textContent?.trim()).toBe('Save')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('yes')
})
