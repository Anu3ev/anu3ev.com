import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'onunmounted-needs-component-instance'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

test('onUnmounted without a component saves no cleanup, so scope.stop() leaves the interval running', async () => {
  vi.useFakeTimers()
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'run.js')
  await vi.advanceTimersByTimeAsync(1000)

  expect(warn.mock.calls.flat().join(' ')).toContain('onUnmounted is called when there is no active component instance')
  expect(vi.getTimerCount()).toBe(1)
  expect(log).toHaveBeenCalledWith('tick')
  expect(rightOptionOf(id)).toBe('no')
})

test('onScopeDispose runs on scope.stop(), so the interval stops', async () => {
  vi.useFakeTimers()
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'on-scope-dispose',
    replacements: [
      { file: 'useTicker.js', from: 'import { onUnmounted } from \'vue\'', to: 'import { onScopeDispose } from \'vue\'' },
      { file: 'useTicker.js', from: 'onUnmounted(() =>', to: 'onScopeDispose(() =>' }
    ]
  })

  await importGeneratedFile(folder, 'run.js')

  expect(vi.getTimerCount()).toBe(0)
  expect(warn).not.toHaveBeenCalled()
})
