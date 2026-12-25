import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watch-destructured-prop-directly-fails-build'

afterEach(() => {
  vi.restoreAllMocks()
})

test('passing the destructured prop straight to watch() stops the SFC compiler', async () => {
  const folder = writeQuestionFiles({ id })

  await expect(importGeneratedFile(folder, 'QuantityLog.vue')).rejects.toThrow(/"quantity" is a destructured prop and should not be passed directly to watch\(\)/)
  expect(rightOptionOf(id)).toBe('compile-error')
})

test('the fix from the explanation, a getter, builds and logs each new value', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'getter',
    replacements: [{ file: 'QuantityLog.vue', from: 'watch(quantity,', to: 'watch(() => quantity,' }]
  })
  const { default: QuantityLog } = await importGeneratedFile<{ default: Component }>(folder, 'QuantityLog.vue')

  const wrapper = mount(QuantityLog, { props: { quantity: 1 } })
  await wrapper.setProps({ quantity: 2 })

  expect(log.mock.calls).toEqual([['quantity is now', 2]])
  expect(wrapper.get('p').text()).toBe('Quantity: 2')
})
