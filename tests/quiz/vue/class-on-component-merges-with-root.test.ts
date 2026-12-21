import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'class-on-component-merges-with-root'

test('the parent classes are added to the classes of the root element', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  const wrapper = mount(App)

  expect(wrapper.get('p').attributes('class')).toBe('foo bar baz boo')
  expect(rightOptionOf(id)).toBe('all-four')
})
