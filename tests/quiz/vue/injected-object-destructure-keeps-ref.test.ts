import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'injected-object-destructure-keeps-ref'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the destructured ref keeps the button in sync, so one click shows South Pole', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: LocationProvider } = await importGeneratedFile<{ default: Component }>(folder, 'LocationProvider.vue')

  const wrapper = mount(LocationProvider)
  const button = wrapper.get('button')
  expect(button.text()).toBe('North Pole')

  await button.trigger('click')

  expect(button.text()).toBe('South Pole')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('south-pole')
})
