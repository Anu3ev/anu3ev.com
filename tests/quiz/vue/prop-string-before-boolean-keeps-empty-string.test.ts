import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'prop-string-before-boolean-keeps-empty-string'

test('with [String, Boolean], a bare disabled stays an empty string, so the class is not added', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: Checkout } = await importGeneratedFile<{ default: Component }>(folder, 'Checkout.vue')

  const wrapper = mount(Checkout)

  expect(wrapper.get('button').text()).toBe('Pay')
  expect(wrapper.get('button').classes()).not.toContain('is-disabled')
  expect(rightOptionOf(id)).toBe('no')
})

test('with [Boolean, String], the bare disabled becomes true and the class is added', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'boolean-first',
    replacements: [{ file: 'MyButton.vue', from: 'disabled: [String, Boolean]', to: 'disabled: [Boolean, String]' }]
  })
  const { default: Checkout } = await importGeneratedFile<{ default: Component }>(folder, 'Checkout.vue')

  const wrapper = mount(Checkout)

  expect(wrapper.get('button').classes()).toContain('is-disabled')
  expect(wrapper.get('button').text()).toBe('Pay')
})
