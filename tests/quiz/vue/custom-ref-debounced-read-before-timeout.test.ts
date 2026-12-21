import { afterEach, expect, test, vi } from 'vitest'
import type { Ref } from 'vue'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'custom-ref-debounced-read-before-timeout'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test('a read right after the assignment logs the old value hello', async () => {
  vi.useFakeTimers()
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'demo.js')

  expect(log).toHaveBeenCalledExactlyOnceWith('hello')
  expect(rightOptionOf(id)).toBe('hello')
})

test('the new value appears only after the 200 ms delay', async () => {
  vi.useFakeTimers()
  const folder = writeQuestionFiles({ id, variant: 'delay' })
  const { useDebouncedRef } = await importGeneratedFile<{ useDebouncedRef: (value: string) => Ref<string> }>(folder, 'useDebouncedRef.js')
  const text = useDebouncedRef('hello')

  text.value = 'world'
  vi.advanceTimersByTime(199)
  const beforeDelay = text.value
  vi.advanceTimersByTime(1)

  expect(beforeDelay).toBe('hello')
  expect(text.value).toBe('world')
})
