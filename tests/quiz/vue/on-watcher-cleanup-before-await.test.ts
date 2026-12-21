import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'on-watcher-cleanup-before-await'

/** The development warning Vue prints when `onWatcherCleanup()` has no watcher to attach to. */
const NO_WATCHER_WARNING = 'onWatcherCleanup() was called when there was no active watcher to associate with.'

/** Answers every search with two product names built from the query. */
const fetchMock = vi.fn(async (url: string, _init: { signal: AbortSignal }) => {
  const text = new URL(url, 'https://shop.example').searchParams.get('q')

  return { json: async () => [`${text} 1`, `${text} 2`] }
})

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  fetchMock.mockClear()
})

test('after the await Vue only warns: the old request is never aborted and results still update', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: ProductSearch } = await importGeneratedFile<{ default: object }>(folder, 'ProductSearch.vue')

  const wrapper = mount(ProductSearch)
  await wrapper.get('input').setValue('lamp')
  await flushPromises()
  await wrapper.get('input').setValue('desk')
  await flushPromises()

  const firstSignal = fetchMock.mock.calls[0]?.[1].signal
  const warnings = warn.mock.calls.map(([message]) => String(message))

  expect(firstSignal?.aborted).toBe(false)
  expect(wrapper.get('ul').text()).toBe('desk 1desk 2')
  expect(warnings).toEqual([expect.stringContaining(NO_WATCHER_WARNING), expect.stringContaining(NO_WATCHER_WARNING)])
  expect(rightOptionOf(id)).toBe('warns-not-registered')
})

test('contrast: called before the await, the cleanup aborts the old request', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({
    id,
    variant: 'before-await',
    replacements: [
      { file: 'useSearch.js', from: '    onWatcherCleanup(() => controller.abort())\n', to: '' },
      { file: 'useSearch.js', from: '    const found =', to: '    onWatcherCleanup(() => controller.abort())\n    const found =' }
    ]
  })
  const { default: ProductSearch } = await importGeneratedFile<{ default: object }>(folder, 'ProductSearch.vue')

  const wrapper = mount(ProductSearch)
  await wrapper.get('input').setValue('lamp')
  await flushPromises()
  await wrapper.get('input').setValue('desk')
  await flushPromises()

  expect(fetchMock.mock.calls[0]?.[1].signal.aborted).toBe(true)
  expect(warn).not.toHaveBeenCalled()
})
