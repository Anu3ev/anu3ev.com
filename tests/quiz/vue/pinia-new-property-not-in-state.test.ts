import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-new-property-not-in-state'

test('a property assigned outside state() does not appear in $state', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: CartPage } = await importGeneratedFile<{ default: object }>(folder, 'CartPage.vue')

  const wrapper = mount(CartPage, { global: { plugins: [createPinia()] } })
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('p').text()).toBe('{"items":[]}')
  expect(rightOptionOf(id)).toBe('without-coupon')
})

test('the same property declared in state() is part of $state', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'declared',
    replacements: [{ file: 'stores/cart.js', from: 'state: () => ({ items: [] })', to: 'state: () => ({ items: [], coupon: \'\' })' }]
  })
  const { default: CartPage } = await importGeneratedFile<{ default: object }>(folder, 'CartPage.vue')

  const wrapper = mount(CartPage, { global: { plugins: [createPinia()] } })
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('p').text()).toBe('{"items":[],"coupon":"SALE"}')
  expect(wrapper.get('p').text()).toContain('SALE')
})
