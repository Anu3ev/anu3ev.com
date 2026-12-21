import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'spread-getter-misses-changes-inside-items'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the spread getter does not read name, so renaming a product logs nothing', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: ProductWatcher } = await importGeneratedFile<{ default: Component }>(folder, 'ProductWatcher.vue')

  const wrapper = mount(ProductWatcher)
  await wrapper.get('button').trigger('click')

  expect(log).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('no')
})

test('the fix from the explanation, deep: true, logs after renaming', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'deep',
    replacements: [{ file: 'ProductWatcher.vue', from: 'console.log(\'changed\'))', to: 'console.log(\'changed\'), { deep: true })' }]
  })
  const { default: ProductWatcher } = await importGeneratedFile<{ default: Component }>(folder, 'ProductWatcher.vue')

  const wrapper = mount(ProductWatcher)
  expect(log).not.toHaveBeenCalled()

  await wrapper.get('button').trigger('click')
  expect(log.mock.calls).toEqual([['changed']])
})
