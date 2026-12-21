import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'options-api-this-unwraps-setup-refs'

test('this.page++ writes through the unwrapped ref, so the page shows 2', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: PageCounter } = await importGeneratedFile<{ default: object }>(folder, 'PageCounter.vue')

  const wrapper = mount(PageCounter)
  await wrapper.get('button').trigger('click')

  expect(rightOptionOf(id)).toBe('page-two')
  expect(wrapper.get('p').text()).toBe(optionText({ id, optionId: 'page-two' }))
  expect(wrapper.get('p').text()).not.toBe(optionText({ id, optionId: 'page-nan' }))
})
