import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-setup-store-has-no-reset'

test('$reset() in a setup store throws in development and the typed query stays', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: SearchFilters } = await importGeneratedFile<{ default: object }>(folder, 'SearchFilters.vue')
  const errors: unknown[] = []

  const wrapper = mount(SearchFilters, {
    global: {
      plugins: [createPinia()],
      config: { errorHandler: error => errors.push(error) }
    }
  })
  await wrapper.get('input').setValue('vue')
  await wrapper.get('button').trigger('click')

  expect(String(errors[0])).toContain('Store "filters" is built using the setup syntax and does not implement $reset()')
  expect(wrapper.get<HTMLInputElement>('input').element.value).toBe('vue')
  expect(rightOptionOf(id)).toBe('throws-and-keeps-query')
})
