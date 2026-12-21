import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'check-before-emit-hides-setup-mistake'

afterEach(() => {
  vi.restoreAllMocks()
})

test('a check before emit swallows the click on 0s: no event, no warning, no change', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')
  const wrapper = mount(App)

  await wrapper.get('button').trigger('click')

  expect(wrapper.get('button').text()).toBe('0s')
  expect(wrapper.get('p').text()).toBe('Duration: 30')
  expect(wrapper.findComponent({ name: 'DurationPicker' }).emitted('update:modelValue')).toBeUndefined()
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('nothing')
})

test('an emit validator instead of the check shows the mistake as a warning', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'emit-validator',
    replacements: [
      { file: 'DurationPicker.vue', from: 'defineEmits([\'update:modelValue\'])', to: 'defineEmits({ \'update:modelValue\': (seconds) => seconds > 0 })' },
      { file: 'DurationPicker.vue', from: '  if (seconds <= 0) return\n\n', to: '' }
    ]
  })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')
  const wrapper = mount(App)

  await wrapper.get('button').trigger('click')

  expect(warn.mock.calls.flat().join(' ')).toContain('Invalid event arguments: event validation failed for event "update:modelValue".')
  expect(wrapper.get('p').text()).toBe('Duration: 0')
})
