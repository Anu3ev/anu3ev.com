import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'options-api-this-has-only-returned-values'

afterEach(() => {
  vi.restoreAllMocks()
})

test('this has the unwrapped page but not pageSize, which setup() did not return', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: ProductList } = await importGeneratedFile<{ default: object }>(folder, 'ProductList.vue')

  const wrapper = mount(ProductList)

  expect(log).toHaveBeenCalledExactlyOnceWith(1, undefined)
  expect(wrapper.get('p').text()).toBe('Page 1')
  expect(rightOptionOf(id)).toBe('page-and-undefined')
})
