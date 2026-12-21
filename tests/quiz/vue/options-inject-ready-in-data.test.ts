import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'options-inject-ready-in-data'

afterEach(() => {
  vi.restoreAllMocks()
})

test('data() can read an injected value, so the heading shows Hello, Ann', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  const wrapper = mount(App)

  expect(wrapper.get('h1').text()).toBe(optionText({ id, optionId: rightOptionOf(id) }))
  expect(wrapper.get('h1').text()).toBe('Hello, Ann')
  expect(warn).not.toHaveBeenCalled()
})
