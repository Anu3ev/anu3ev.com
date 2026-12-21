import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'function-prop-default-is-the-function'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the default of a Function prop is the function itself, so the template calls it with 5', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: CartTotal } = await importGeneratedFile<{ default: object }>(folder, 'CartTotal.vue')

  const wrapper = mount(CartTotal)

  expect(wrapper.html()).toBe(optionText({ id, optionId: rightOptionOf(id) }))
  expect(wrapper.html()).toBe('<p>$5</p>')
  expect(warn).not.toHaveBeenCalled()
})
