import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'array-index-assignment-is-reactive'

test('writing to an array index re-renders the list', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: TagList } = await importGeneratedFile<{ default: object }>(folder, 'TagList.vue')

  const wrapper = mount(TagList)
  expect(wrapper.findAll('li').map(item => item.text())).toEqual(['a', 'b'])

  await wrapper.get('button').trigger('click')

  expect(wrapper.findAll('li').map(item => item.text())).toEqual(['a', 'c'])
  expect(rightOptionOf(id)).toBe('yes')
})
