import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-for-object-value-comes-first'

test('the first alias gets the value and the second gets the key, whatever their names', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: BookInfo } = await importGeneratedFile<{ default: object }>(folder, 'BookInfo.vue')

  const wrapper = mount(BookInfo)

  expect(wrapper.findAll('li').map(item => item.text())).toEqual(['How to do lists in Vue: title', 'Jane Doe: author'])
  expect(rightOptionOf(id)).toBe('value-then-key')
})
