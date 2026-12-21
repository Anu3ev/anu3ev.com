import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watch-reactive-array-directly-is-deep'

afterEach(() => {
  vi.restoreAllMocks()
})

test('a reactive array passed directly is watched deeply, so push logs once', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: ListWatcher } = await importGeneratedFile<{ default: Component }>(folder, 'ListWatcher.vue')

  const wrapper = mount(ListWatcher)
  await wrapper.get('button').trigger('click')

  expect(log.mock.calls).toEqual([['changed']])
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('yes')
})
