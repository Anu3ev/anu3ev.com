import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'prop-default-used-for-explicit-undefined'

test('a prop passed as undefined gets its default value', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  const paragraph = mount(App).get('p')

  expect(paragraph.text()).toBe('Hello, Guest!')
  expect(rightOptionOf(id)).toBe('guest')
})
