import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'countdown-start-checks-remaining'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

test('at 0, start() still sets isRunning to true and starts a timer that never counts', async () => {
  vi.useFakeTimers()
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'run.js')

  expect(log).toHaveBeenCalledExactlyOnceWith(true)
  expect(vi.getTimerCount()).toBe(1)
  expect(rightOptionOf(id)).toBe('true')
})

test('checking remaining in start() keeps the flag false and starts no timer', async () => {
  vi.useFakeTimers()
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'start-checks-remaining',
    replacements: [{ file: 'useCountdown.js', from: 'if (isRunning.value) return', to: 'if (isRunning.value || remaining.value === 0) return' }]
  })

  await importGeneratedFile(folder, 'run.js')

  expect(log).toHaveBeenCalledExactlyOnceWith(false)
  expect(vi.getTimerCount()).toBe(0)
})
