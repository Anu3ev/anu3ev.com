import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'prop-object-mutation-is-not-blocked'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the nested change reaches the parent, and the top-level assignment is blocked with a warning', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('p').text()).toBe('Bob / Old')
  expect(warn).toHaveBeenCalledTimes(1)
  expect(warn.mock.calls.flat().join(' ')).toContain('Set operation on key "title" failed: target is readonly')
  expect(rightOptionOf(id)).toBe('nested-changes-top-blocked')
})
