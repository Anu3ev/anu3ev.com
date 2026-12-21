import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'prop-number-boolean-casts-bare-attribute'

afterEach(() => {
  vi.restoreAllMocks()
})

test('with [Number, Boolean], a bare attribute is cast to true', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)

  expect(log).toHaveBeenCalledExactlyOnceWith(true)
  expect(wrapper.get('span').classes()).toContain('large')
  expect(rightOptionOf(id)).toBe('true')
})

test('with [Boolean, Number], the order makes no difference', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'boolean-first',
    replacements: [{ file: 'Avatar.vue', from: 'size: [Number, Boolean]', to: 'size: [Boolean, Number]' }]
  })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)

  expect(log).toHaveBeenCalledExactlyOnceWith(true)
  expect(wrapper.get('span').classes()).toContain('large')
})
