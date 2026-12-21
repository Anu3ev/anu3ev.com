import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watch-getter-on-array-misses-push'

afterEach(() => {
  vi.restoreAllMocks()
})

test('a getter that returns the same array does not fire after push', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: ListWatcher } = await importGeneratedFile<{ default: Component }>(folder, 'ListWatcher.vue')

  const wrapper = mount(ListWatcher)
  await wrapper.get('button').trigger('click')

  expect(log).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('no')
})

test('the fix from the explanation, deep: true, logs after push', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'deep',
    replacements: [{ file: 'ListWatcher.vue', from: 'console.log(\'changed\'))', to: 'console.log(\'changed\'), { deep: true })' }]
  })
  const { default: ListWatcher } = await importGeneratedFile<{ default: Component }>(folder, 'ListWatcher.vue')

  const wrapper = mount(ListWatcher)
  expect(log).not.toHaveBeenCalled()

  await wrapper.get('button').trigger('click')
  expect(log.mock.calls).toEqual([['changed']])
})
