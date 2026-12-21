import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'interval-flag-does-not-stop-timer'

afterEach(() => {
  vi.useRealTimers()
})

test('stop() only resets the flag, so three start() calls leave three intervals running', async () => {
  vi.useFakeTimers()
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'run.js')

  expect(vi.getTimerCount()).toBe(3)
  await vi.advanceTimersByTimeAsync(5000)
  expect(vi.getTimerCount()).toBe(3)
  expect(rightOptionOf(id)).toBe('three')
})

test('when stop() calls clearInterval, only the last start() leaves a timer', async () => {
  vi.useFakeTimers()
  const folder = writeQuestionFiles({
    id,
    variant: 'stop-clears-interval',
    replacements: [{ file: 'useCountdown.js', from: 'isRunning.value = false', to: 'clearInterval(intervalId)\n    isRunning.value = false' }]
  })

  await importGeneratedFile(folder, 'run.js')

  expect(vi.getTimerCount()).toBe(1)
  await vi.advanceTimersByTimeAsync(5000)
  expect(vi.getTimerCount()).toBe(1)
})
