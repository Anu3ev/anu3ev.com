import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'destructured-store-state-loses-reactivity'

test('a count destructured from the store is a plain number, so the paragraph stays at 0', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: CounterDisplay } = await importGeneratedFile<{ default: Component }>(folder, 'CounterDisplay.vue')

  const wrapper = mount(CounterDisplay, { global: { plugins: [createPinia()] } })
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('p').text()).toBe('0')
  expect(rightOptionOf(id)).toBe('no')
})

test('the fix from the explanation, storeToRefs, shows 1 after the click', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'store-to-refs',
    replacements: [
      { file: 'CounterDisplay.vue', from: 'import { useCounterStore } from \'./stores/counter\'', to: 'import { storeToRefs } from \'pinia\'\nimport { useCounterStore } from \'./stores/counter\'' },
      { file: 'CounterDisplay.vue', from: 'const { count } = store', to: 'const { count } = storeToRefs(store)' }
    ]
  })
  const { default: CounterDisplay } = await importGeneratedFile<{ default: Component }>(folder, 'CounterDisplay.vue')

  const wrapper = mount(CounterDisplay, { global: { plugins: [createPinia()] } })
  expect(wrapper.get('p').text()).toBe('0')

  await wrapper.get('button').trigger('click')
  expect(wrapper.get('p').text()).toBe('1')
})
