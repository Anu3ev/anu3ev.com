import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'checkbox-array-keeps-click-order'

test('checking b and then a stores the values in click order', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: Choices } = await importGeneratedFile<{ default: object }>(folder, 'Choices.vue')

  const wrapper = mount(Choices)
  await wrapper.get('input[value="b"]').setValue(true)
  await wrapper.get('input[value="a"]').setValue(true)
  const selected = JSON.parse(wrapper.get('p').text())

  expect(selected).toEqual(JSON.parse(optionText({ id, optionId: rightOptionOf(id) })))
  expect(selected).not.toEqual(JSON.parse(optionText({ id, optionId: 'a-then-b' })))
  expect(rightOptionOf(id)).toBe('b-then-a')
})
