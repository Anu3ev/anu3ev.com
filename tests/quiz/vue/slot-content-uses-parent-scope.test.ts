import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'slot-content-uses-parent-scope'

afterEach(() => {
  vi.restoreAllMocks()
})

test('slot content looks up rows in App, so nothing is shown and Vue warns', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)

  expect(wrapper.get('section').text()).toBe('Rows:')
  expect(warn.mock.calls.flat().join(' ')).toContain('Property "rows" was accessed during render but is not defined on instance')
  expect(rightOptionOf(id)).toBe('no')
})

test('the fix from the explanation, a scoped slot, shows the rows', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'scoped-slot',
    replacements: [
      { file: 'DataTable.vue', from: '<slot />', to: '<slot :rows="rows" />' },
      { file: 'App.vue', from: '<DataTable>', to: '<DataTable v-slot="{ rows }">' }
    ]
  })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)

  expect(wrapper.get('section').text()).toContain('Rows:')
  expect(wrapper.get('section').text()).toContain('"Ann"')
})
