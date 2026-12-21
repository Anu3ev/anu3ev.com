import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'computed-triggers-only-on-value-change'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the effect logs true on its first run and false after count becomes 5, so 2 times', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'logParity.js')

  expect(log.mock.calls).toEqual([[true], [false]])
  expect(rightOptionOf(id)).toBe('two-times')
})
