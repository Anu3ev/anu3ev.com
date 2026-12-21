import { flushPromises, mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'hooks-after-top-level-await-in-suspense'

afterEach(() => {
  vi.restoreAllMocks()
})

test('inside Suspense, onMounted from a composable called after a top-level await still runs', async () => {
  vi.spyOn(console, 'info').mockImplementation(() => {})
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  expect(wrapper.text()).toBe('Loading...')
  await flushPromises()

  expect(wrapper.text()).toBe('Theme: dark')
  expect(log).toHaveBeenCalledExactlyOnceWith('Theme dark mounted')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('yes')
})
