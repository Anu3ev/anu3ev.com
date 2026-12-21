import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'default-slot-fallback-content'

test('slot content from the parent replaces the fallback, which shows only without content', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  const { default: SubmitButton } = await importGeneratedFile<{ default: object }>(folder, 'SubmitButton.vue')

  expect(mount(App).get('button').text()).toBe('Save')
  expect(mount(SubmitButton).get('button').text()).toBe('Submit')
  expect(rightOptionOf(id)).toBe('save')
})
