import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'class-binding-object-with-static-class'

test('the static class is merged with the truthy keys only', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: StatusBox } = await importGeneratedFile<{ default: object }>(folder, 'StatusBox.vue')

  const wrapper = mount(StatusBox)

  expect(wrapper.get('div').attributes('class')).toBe('static active')
  expect(rightOptionOf(id)).toBe('static-active')
})
