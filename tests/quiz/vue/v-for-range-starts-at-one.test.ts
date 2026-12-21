import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-for-range-starts-at-one'

test('v-for over the number 2 renders Page 1 and Page 2', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: PageList } = await importGeneratedFile<{ default: object }>(folder, 'PageList.vue')

  const wrapper = mount(PageList)
  const pages = wrapper.findAll('li').map(item => item.text())

  expect(pages).toEqual(['Page 1', 'Page 2'])
  expect(pages).not.toContain('Page 0')
  expect(rightOptionOf(id)).toBe('page-1-and-page-2')
})
