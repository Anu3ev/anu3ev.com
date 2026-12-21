import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-state-assignment-patches'

afterEach(() => {
  vi.restoreAllMocks()
})

test('assigning an object to $state patches only items, so coupon stays SALE', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: CartCoupon } = await importGeneratedFile<{ default: object }>(folder, 'CartCoupon.vue')
  const pinia = createPinia()

  const wrapper = mount(CartCoupon, { global: { plugins: [pinia] } })

  expect(wrapper.get('p').text()).toBe('Coupon: SALE')
  expect(pinia.state.value.cart).toEqual({ items: ['pen'], coupon: 'SALE' })
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('coupon-stays')
})
