import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-patch-replaces-arrays'

test('a patch puts the new array in place of the old one', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: CartItems } = await importGeneratedFile<{ default: object }>(folder, 'CartItems.vue')

  const wrapper = mount(CartItems, { global: { plugins: [createPinia()] } })

  expect(rightOptionOf(id)).toBe('new-array')
  expect(wrapper.get('p').text()).toBe(optionText({ id, optionId: 'new-array' }))
  expect(wrapper.get('p').text()).not.toBe(optionText({ id, optionId: 'merged-by-index' }))
})
