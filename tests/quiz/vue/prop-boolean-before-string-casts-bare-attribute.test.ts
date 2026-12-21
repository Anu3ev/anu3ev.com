import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'prop-boolean-before-string-casts-bare-attribute'

afterEach(() => {
  vi.restoreAllMocks()
})

test('with [Boolean, String], a bare attribute is cast to true', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)

  expect(log).toHaveBeenCalledExactlyOnceWith(true)
  expect(wrapper.get('article').classes()).toContain('compact')
  expect(rightOptionOf(id)).toBe('true')
})

test('with [String, Boolean], the same bare attribute stays an empty string', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'string-first',
    replacements: [{ file: 'UserCard.vue', from: 'compact: [Boolean, String]', to: 'compact: [String, Boolean]' }]
  })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  mount(App)

  expect(log).toHaveBeenCalledExactlyOnceWith('')
  expect(rightOptionOf(id)).not.toBe('empty-string')
})
