import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'define-model-already-declares-update-event'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the redundant defineEmits compiles, and one click makes clicks 1 with no warning', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('p').text()).toBe('Clicks: 1')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('works-redundant')
})

test('the shorter fix, count.value++ without defineEmits, behaves the same', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'model-only',
    replacements: [
      { file: 'ClickCounter.vue', from: 'const emit = defineEmits([\'update:count\'])\n', to: '' },
      { file: 'ClickCounter.vue', from: 'emit(\'update:count\', count.value + 1)', to: 'count.value++' }
    ]
  })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  expect(wrapper.get('p').text()).toBe('Clicks: 0')

  await wrapper.get('button').trigger('click')
  expect(wrapper.get('p').text()).toBe('Clicks: 1')
})
