import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'error-captured-skips-own-errors'

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

test('onErrorCaptured() does not see an error from its own component, so only the app handler logs', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  document.body.innerHTML = '<div id="app"></div>'
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')

  expect(log.mock.calls.map(([line]) => line)).toEqual(['app handler: Profile failed'])
  expect(rightOptionOf(id)).toBe('only-app-handler')
})
