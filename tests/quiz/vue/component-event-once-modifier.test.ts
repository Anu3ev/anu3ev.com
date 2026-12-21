import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'component-event-once-modifier'

test('@notify.once runs the listener only for the first of three emits', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  const wrapper = mount(App)
  for (let click = 0; click < 3; click++) await wrapper.get('button').trigger('click')

  expect(wrapper.get('p').text()).toBe('Notifications: 1')
  expect(rightOptionOf(id)).toBe('one')
})
