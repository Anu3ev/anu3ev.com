import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'props-are-readonly-in-child'

afterEach(() => {
  vi.restoreAllMocks()
})

test('writing a prop warns that props are readonly and changes nothing', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  const wrapper = mount(App)

  await wrapper.get('h2').trigger('click')

  expect(warn.mock.calls.flat().join(' ')).toContain('Set operation on key "title" failed: target is readonly.')
  expect(wrapper.get('h2').text()).toBe('Old')
  expect(wrapper.get('p').text()).toBe('Parent: Old')
  expect(rightOptionOf(id)).toBe('readonly-warning')
})
