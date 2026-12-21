import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'clear-interval-needs-ref-value'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

test('clearInterval(ref) stops nothing, so the interval keeps ticking', async () => {
  vi.useFakeTimers()
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'ticker.js')
  await vi.advanceTimersByTimeAsync(3000)

  expect(log).toHaveBeenCalledTimes(3)
  expect(vi.getTimerCount()).toBe(1)
  expect(rightOptionOf(id)).toBe('no')
})

test('clearInterval(intervalId.value) stops the interval', async () => {
  vi.useFakeTimers()
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'clear-ref-value',
    replacements: [{ file: 'ticker.js', from: 'clearInterval(intervalId)', to: 'clearInterval(intervalId.value)' }]
  })

  await importGeneratedFile(folder, 'ticker.js')
  await vi.advanceTimersByTimeAsync(3000)

  expect(log).not.toHaveBeenCalled()
  expect(vi.getTimerCount()).toBe(0)
})
