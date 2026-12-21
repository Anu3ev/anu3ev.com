import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-patch-function-subscribe-once'

afterEach(() => {
  vi.restoreAllMocks()
})

test('one $patch() with a function triggers the subscription once with "patch function"', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: CartPanel } = await importGeneratedFile<{ default: object }>(folder, 'CartPanel.vue')

  const wrapper = mount(CartPanel, { global: { plugins: [createPinia()] } })
  await wrapper.get('button').trigger('click')
  await flushPromises()

  expect(wrapper.get('p').text()).toBe('1 items, 3 EUR')
  expect(log.mock.calls).toEqual([['patch function']])
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('patch-function-once')
})
