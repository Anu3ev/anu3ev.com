import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'emitted-never-fired-is-undefined'

test('emitted() returns undefined for an event that never fired, so toEqual([]) fails', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: ConfirmBox } = await importGeneratedFile<{ default: Component }>(folder, 'ConfirmBox.vue')
  const wrapper = mount(ConfirmBox)

  expect(() => expect(wrapper.emitted('close')).toEqual([])).toThrow()
  expect(wrapper.emitted('close')).toBeUndefined()
  expect(rightOptionOf(id)).toBe('no')
})
