import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-model-ignores-value-attribute'

test('v-model takes the start value from the ref, not from the value attribute', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: GreetingField } = await importGeneratedFile<{ default: object }>(folder, 'GreetingField.vue')

  const wrapper = mount(GreetingField)

  expect(wrapper.get('input').element.value).toBe('')
  expect(wrapper.get('p').text()).toBe('Hello,')
  expect(rightOptionOf(id)).toBe('empty')
})
