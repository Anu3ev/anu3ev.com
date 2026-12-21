import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-model-lazy-syncs-on-change'

test('.lazy ignores input events and syncs on change', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: MessageField } = await importGeneratedFile<{ default: object }>(folder, 'MessageField.vue')
  const wrapper = mount(MessageField)
  const input = wrapper.get('input')

  input.element.value = 'hello'
  await input.trigger('input')
  const textWhileTyping = wrapper.get('p').text()
  await input.trigger('change')

  expect(textWhileTyping).toBe('Message:')
  expect(wrapper.get('p').text()).toBe('Message: hello')
  expect(rightOptionOf(id)).toBe('no')
})
