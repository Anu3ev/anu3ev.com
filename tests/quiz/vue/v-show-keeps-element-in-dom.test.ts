import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-show-keeps-element-in-dom'

test('v-show renders the paragraph and hides it with display: none', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: DetailsBox } = await importGeneratedFile<{ default: object }>(folder, 'DetailsBox.vue')

  const wrapper = mount(DetailsBox)
  const paragraph = wrapper.get('p')

  expect(paragraph.text()).toBe('Details')
  expect(paragraph.element.style.display).toBe('none')
  expect(rightOptionOf(id)).toBe('yes')
})
