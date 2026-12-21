import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'prop-object-default-receives-raw-props'

test('the default factory reads title from the raw props', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  const heading = mount(App).get('h2')

  expect(heading.text()).toBe('VUE TIPS')
  expect(rightOptionOf(id)).toBe('uppercase-title')
})
