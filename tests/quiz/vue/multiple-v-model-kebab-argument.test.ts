import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'multiple-v-model-kebab-argument'

afterEach(() => {
  vi.restoreAllMocks()
})

test('v-model:first-name syncs defineModel(\'firstName\'), and the other model keeps its value', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: UserForm } = await importGeneratedFile<{ default: object }>(folder, 'UserForm.vue')

  const wrapper = mount(UserForm)
  await wrapper.get('input[aria-label="First name"]').setValue('Ann')

  expect(wrapper.get('p').text()).toBe(optionText({ id, optionId: rightOptionOf(id) }))
  expect(wrapper.get('p').text()).toBe('Full name: Ann Doe')
  expect(warn).not.toHaveBeenCalled()
})
