import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'computed-readonly-without-setter'

afterEach(() => {
  vi.restoreAllMocks()
})

test('writing a getter-only computed warns and keeps the value', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: FullName } = await importGeneratedFile<{ default: object }>(folder, 'FullName.vue')
  const errorHandler = vi.fn()
  const wrapper = mount(FullName, { global: { config: { errorHandler } } })

  await wrapper.get('button').trigger('click')

  expect(warn.mock.calls.flat().join(' ')).toContain('Write operation failed: computed value is readonly')
  expect(wrapper.get('button').text()).toBe('John Doe')
  expect(errorHandler).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('warning-no-change')
})
