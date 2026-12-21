import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'provide-property-value-is-snapshot'

test('providing user.name passes the string Ann, so the descendant never shows Bob', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('p').text()).toBe('Ann')
  expect(rightOptionOf(id)).toBe('no')
})

test('the fix from the explanation, a getter ref, shows Bob after the click', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'getter-ref',
    replacements: [
      { file: 'App.vue', from: 'import { provide, reactive } from \'vue\'', to: 'import { provide, reactive, toRef } from \'vue\'' },
      { file: 'App.vue', from: 'provide(\'username\', user.name)', to: 'provide(\'username\', toRef(() => user.name))' }
    ]
  })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  expect(wrapper.get('p').text()).toBe('Ann')

  await wrapper.get('button').trigger('click')
  expect(wrapper.get('p').text()).toBe('Bob')
})
