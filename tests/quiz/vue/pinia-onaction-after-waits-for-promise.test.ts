import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-onaction-after-waits-for-promise'

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true })))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('the $onAction listener logs first, and after() waits until the async action finishes', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')
  await flushPromises()

  expect(log.mock.calls.map(([line]) => line)).toEqual(['start saveTodo', 'saving', 'saved', 'done saveTodo'])
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('after-waits')
})
