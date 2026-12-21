import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'computed-returning-new-object-retriggers'

afterEach(() => {
  vi.restoreAllMocks()
})

test('a computed that returns a new object triggers the effect on every change', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'parityLog.js')

  expect(log.mock.calls).toEqual([['isEven:', false], ['isEven:', false], ['isEven:', false]])
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('three-times')
})

test('contrast: returning oldValue when isEven is the same logs once', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({
    id,
    variant: 'stable',
    replacements: [{
      file: 'parityLog.js',
      from: 'computed(() => ({ isEven: count.value % 2 === 0 }))',
      to: `computed((oldValue) => {
  const newValue = { isEven: count.value % 2 === 0 }

  return oldValue?.isEven === newValue.isEven ? oldValue : newValue
})`
    }]
  })

  await importGeneratedFile(folder, 'parityLog.js')

  expect(log.mock.calls).toEqual([['isEven:', false]])
  expect(warn).not.toHaveBeenCalled()
})
