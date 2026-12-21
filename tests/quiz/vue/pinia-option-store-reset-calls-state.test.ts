import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-option-store-reset-calls-state'

test('$reset() in an option store calls state() again, so query is an empty string', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: SearchFilters } = await importGeneratedFile<{ default: object }>(folder, 'SearchFilters.vue')

  const wrapper = mount(SearchFilters, { global: { plugins: [createPinia()] } })

  expect(wrapper.get('p').text()).toBe('Query: ""')
  expect(rightOptionOf(id)).toBe('yes')
})
