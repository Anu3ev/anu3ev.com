import { mount } from '@vue/test-utils'
import { isRef } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'options-api-nested-ref-not-unwrapped'

afterEach(() => {
  vi.restoreAllMocks()
})

test('a ref inside a returned object is not unwrapped on this, but the template prints its value', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: ProductList } = await importGeneratedFile<{ default: object }>(folder, 'ProductList.vue')

  const wrapper = mount(ProductList)
  const [loggedPage] = log.mock.calls[0] ?? []

  expect(isRef(loggedPage)).toBe(true)
  expect(wrapper.get('p').text()).toBe('Page 1')
  expect(rightOptionOf(id)).toBe('ref-object')
})
