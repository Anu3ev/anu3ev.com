import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'define-model-default-not-synced-to-parent'

test('the child shows its default 1, and the parent ref stays undefined', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: OrderForm } = await importGeneratedFile<{ default: Component }>(folder, 'OrderForm.vue')

  const wrapper = mount(OrderForm)
  const [childLine, parentLine] = wrapper.findAll('p')

  expect(childLine.text()).toBe('Child: 1')
  expect(parentLine.text()).toBe('Parent:')
  expect(rightOptionOf(id)).toBe('child-only')
})
