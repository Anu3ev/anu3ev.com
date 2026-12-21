import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'setup-object-keeps-template'

afterEach(() => {
  vi.restoreAllMocks()
})

test('setup() returning an object keeps the template, which reads the unwrapped ref', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: Greeting } = await importGeneratedFile<{ default: Component }>(folder, 'Greeting.js')

  const wrapper = mount(Greeting)

  expect(wrapper.html()).toBe('<p>Hi</p>')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('paragraph-hi')
})
