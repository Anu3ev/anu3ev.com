import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'emit-extra-arguments-arrive-separately'

test('each extra $emit argument reaches the listener as its own argument', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  const wrapper = mount(App)
  expect(wrapper.get('p').text()).toBe('Color: none')
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('p').text()).toBe('Color: rgb(255, 128, 0)')
  expect(rightOptionOf(id)).toBe('three-arguments')
})
