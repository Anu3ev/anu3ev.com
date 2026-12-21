import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'template-ref-in-v-for-is-array'

afterEach(() => {
  vi.restoreAllMocks()
})

test('a ref inside v-for holds an array of all the li elements in onMounted', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: ShoppingList } = await importGeneratedFile<{ default: object }>(folder, 'ShoppingList.vue')

  const wrapper = mount(ShoppingList)
  const listItems = wrapper.findAll('li').map(item => item.element)

  expect(listItems).toHaveLength(3)
  expect(log.mock.calls).toEqual([[listItems]])
  expect(rightOptionOf(id)).toBe('array-of-items')
})
