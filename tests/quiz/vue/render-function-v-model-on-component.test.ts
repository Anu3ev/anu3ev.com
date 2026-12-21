import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'render-function-v-model-on-component'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts `SearchPage` with one option's props object, types "vue" into the input and returns the page. */
async function typeIntoSearchWithOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'SearchPage.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: SearchPage } = await importGeneratedFile<{ default: Component }>(folder, 'SearchPage.js')

  const wrapper = mount(SearchPage)
  await wrapper.get('input').setValue('vue')

  return wrapper
}

test('modelValue plus onUpdate:modelValue updates the query like v-model', async () => {
  const warn = vi.spyOn(console, 'warn')

  const wrapper = await typeIntoSearchWithOption('on-update-model-value')

  expect(wrapper.get('p').text()).toBe('Searching for: vue')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('on-update-model-value')
})

test.each(['v-model-key', 'update-model-value', 'on-update-value'])('option %s never updates the query, though SearchInput emits the new value', async (optionId) => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})

  const wrapper = await typeIntoSearchWithOption(optionId)

  expect(wrapper.findComponent({ name: 'SearchInput' }).emitted('update:modelValue')).toEqual([['vue']])
  expect(wrapper.get('p').text()).toBe('Searching for:')
})
