import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'composable-call-with-store-value-is-snapshot'

test('useTotal(store.count) receives the number 1, so the total stays 10', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: CartTotal } = await importGeneratedFile<{ default: Component }>(folder, 'CartTotal.vue')

  const wrapper = mount(CartTotal, { global: { plugins: [createPinia()] } })
  expect(wrapper.get('p').text()).toBe('Total: 10')

  await wrapper.get('button').trigger('click')
  expect(wrapper.get('p').text()).toBe('Total: 10')
  expect(rightOptionOf(id)).toBe('no')
})

test('the fix from the explanation, a getter, updates the total to 20', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'getter',
    replacements: [{ file: 'CartTotal.vue', from: 'useTotal(store.count)', to: 'useTotal(() => store.count)' }]
  })
  const { default: CartTotal } = await importGeneratedFile<{ default: Component }>(folder, 'CartTotal.vue')

  const wrapper = mount(CartTotal, { global: { plugins: [createPinia()] } })
  expect(wrapper.get('p').text()).toBe('Total: 10')

  await wrapper.get('button').trigger('click')
  expect(wrapper.get('p').text()).toBe('Total: 20')
})
