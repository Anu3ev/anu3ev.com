import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'reactive-destructure-loses-reactivity'

test('incrementing the destructured copy leaves state.count at 0', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: StateCounter } = await importGeneratedFile<{ default: object }>(folder, 'StateCounter.vue')
  const errorHandler = vi.fn()
  const wrapper = mount(StateCounter, { global: { config: { errorHandler } } })

  await wrapper.get('button').trigger('click')

  expect(wrapper.get('button').text()).toBe('0')
  expect(errorHandler).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('zero')
})
