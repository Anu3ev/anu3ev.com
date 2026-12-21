import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'lifecycle-hook-must-register-synchronously'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test('onMounted inside setTimeout has no component, so Vue warns and never calls it', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: DelayedHook } = await importGeneratedFile<{ default: object }>(folder, 'DelayedHook.vue')
  vi.useFakeTimers()

  mount(DelayedHook)
  vi.advanceTimersByTime(100)

  expect(log).not.toHaveBeenCalled()
  expect(warn.mock.calls.flat().join(' ')).toContain('onMounted is called when there is no active component instance')
  expect(rightOptionOf(id)).toBe('no')
})
