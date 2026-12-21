import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'missing-boolean-prop-is-false'

afterEach(() => {
  vi.restoreAllMocks()
})

test('a missing Boolean prop is cast to false', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  mount(App)

  expect(log.mock.calls).toEqual([[false]])
  expect(rightOptionOf(id)).toBe('false')
})

test('an untyped prop written as a bare attribute is an empty string, not true', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'untyped-bare-attribute',
    replacements: [
      { file: 'Spinner.vue', from: 'defineProps({ loading: Boolean })', to: 'defineProps([\'loading\'])' },
      { file: 'App.vue', from: '<Spinner />', to: '<Spinner loading />' }
    ]
  })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  mount(App)

  expect(log.mock.calls).toEqual([['']])
  expect(log).toHaveBeenCalledTimes(1)
})
