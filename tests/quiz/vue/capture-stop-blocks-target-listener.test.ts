import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'capture-stop-blocks-target-listener'

afterEach(() => {
  vi.restoreAllMocks()
})

test('.capture.stop on the div stops the click before the button, so only outer is logged', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: ClickBox } = await importGeneratedFile<{ default: Component }>(folder, 'ClickBox.vue')

  const wrapper = mount(ClickBox)
  await wrapper.get('button').trigger('click')

  expect(log.mock.calls.flat()).toEqual(['outer'])
  expect(rightOptionOf(id)).toBe('no')
})

test('without .stop the button listener runs after the capture listener', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'no-stop',
    replacements: [{ file: 'ClickBox.vue', from: '@click.capture.stop', to: '@click.capture' }]
  })
  const { default: ClickBox } = await importGeneratedFile<{ default: Component }>(folder, 'ClickBox.vue')

  const wrapper = mount(ClickBox)
  await wrapper.get('button').trigger('click')

  expect(log.mock.calls.flat()).toEqual(['outer', 'inner'])
  expect(log).toHaveBeenCalledTimes(2)
})
