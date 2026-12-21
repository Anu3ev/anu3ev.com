import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'functional-component-attrs-fallthrough'

test('a functional component without props passes only class to its root, not id or text', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: SaveStatus } = await importGeneratedFile<{ default: object }>(folder, 'SaveStatus.js')

  const wrapper = mount(SaveStatus)

  expect(rightOptionOf(id)).toBe('class-only')
  expect(wrapper.html()).toBe(optionText({ id, optionId: 'class-only' }))
  expect(wrapper.html()).not.toBe(optionText({ id, optionId: 'id-and-class' }))
})
