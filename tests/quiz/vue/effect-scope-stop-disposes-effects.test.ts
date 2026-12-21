import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'effect-scope-stop-disposes-effects'

afterEach(() => {
  vi.restoreAllMocks()
})

test('after scope.stop() the watcher does not run again, so only counter: 5 follows the first run', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'scope.js')

  expect(log.mock.calls.map(([line]) => line)).toEqual(['doubled: 2', 'counter: 5'])
  expect(rightOptionOf(id)).toBe('only-counter')
})

test('without scope.stop() the same change logs doubled: 10', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'scope-not-stopped',
    replacements: [{ file: 'scope.js', from: 'scope.stop()\n', to: '' }]
  })

  await importGeneratedFile(folder, 'scope.js')

  expect(log.mock.calls.map(([line]) => line)).toEqual(['doubled: 2', 'doubled: 10', 'counter: 5'])
  expect(log).toHaveBeenCalledTimes(3)
})
