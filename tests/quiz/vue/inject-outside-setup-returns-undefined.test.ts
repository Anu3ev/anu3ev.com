import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'inject-outside-setup-returns-undefined'

afterEach(() => {
  vi.restoreAllMocks()
})

test('inject() in a click handler warns once and returns undefined', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: ThemeProvider } = await importGeneratedFile<{ default: Component }>(folder, 'ThemeProvider.vue')

  const wrapper = mount(ThemeProvider)
  await wrapper.get('button').trigger('click')

  expect(log.mock.calls).toEqual([[undefined]])
  expect(warn).toHaveBeenCalledTimes(1)
  expect(warn.mock.calls[0][0]).toContain('inject() can only be used inside setup() or functional components.')
  expect(rightOptionOf(id)).toBe('logs-undefined-and-warns')
})
