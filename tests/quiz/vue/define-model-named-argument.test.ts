import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'define-model-named-argument'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Fills `defineModel()` with one option, types `About` into the input and returns the parent's heading. */
async function typeTitleWith(optionId: string) {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'UserForm.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  await wrapper.get('input').setValue('About')

  return wrapper.get('h1').text()
}

test('defineModel(\'title\') matches v-model:title, so typing updates pageTitle', async () => {
  expect(await typeTitleWith('title')).toBe('About')
  expect(rightOptionOf(id)).toBe('title')
})

test('the other arguments bind another model, so pageTitle stays Home', async () => {
  expect(await typeTitleWith('model-value')).toBe('Home')
  expect(await typeTitleWith('update-title')).toBe('Home')
  expect(await typeTitleWith('name-option')).toBe('Home')
})
