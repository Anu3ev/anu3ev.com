import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'define-model-set-applies-custom-modifier'

test('the set option sees { capitalize: true } and the parent gets the capitalized value', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  const wrapper = mount(App)
  await wrapper.get('input').setValue('vue')

  expect(wrapper.get('p').text()).toBe('Saved: Vue')
  expect(rightOptionOf(id)).toBe('capitalized')
})
