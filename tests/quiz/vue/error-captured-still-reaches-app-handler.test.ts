import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'error-captured-still-reaches-app-handler'

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

test('a hook that returns nothing lets the error go on to app.config.errorHandler', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  document.body.innerHTML = '<div id="app"></div>'
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')

  expect(log.mock.calls.map(([line]) => line)).toEqual(['captured: User not found', 'app handler: User not found'])
  expect(rightOptionOf(id)).toBe('both')
})
