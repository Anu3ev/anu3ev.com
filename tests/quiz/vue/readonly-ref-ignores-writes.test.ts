import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'readonly-ref-ignores-writes'

afterEach(() => {
  vi.restoreAllMocks()
})

test('writing to a readonly ref is ignored with a warning, so the button keeps 0', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: FiveButton } = await importGeneratedFile<{ default: Component }>(folder, 'FiveButton.vue')

  const wrapper = mount(FiveButton)
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('button').text()).toBe('0')
  expect(warn.mock.calls.flat().join(' ')).toContain('Set operation on key "value" failed: target is readonly.')
  expect(rightOptionOf(id)).toBe('zero')
})
