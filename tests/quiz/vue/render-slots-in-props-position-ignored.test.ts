import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'render-slots-in-props-position-ignored'

test('a slot function in the props position becomes an attribute, so the title slot shows its fallback', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: DeleteDialog } = await importGeneratedFile<{ default: Component }>(folder, 'DeleteDialog.js')

  const wrapper = mount(DeleteDialog)

  expect(wrapper.get('section').text()).toBe('No title')
  expect(wrapper.find('h2').exists()).toBe(false)
  expect(wrapper.get('section').attributes('title')).toContain('Delete file?')
  expect(rightOptionOf(id)).toBe('fallback')
})
