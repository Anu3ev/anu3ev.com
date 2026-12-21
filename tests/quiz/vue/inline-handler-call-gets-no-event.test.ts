import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'inline-handler-call-gets-no-event'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the inline handler save() passes no arguments, so save logs undefined', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: SaveButton } = await importGeneratedFile<{ default: Component }>(folder, 'SaveButton.vue')

  const wrapper = mount(SaveButton)
  await wrapper.get('button').trigger('click')

  expect(log.mock.calls).toEqual([[undefined]])
  expect(rightOptionOf(id)).toBe('undefined')
})

test('a method handler without parentheses receives the native click event', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'method-handler',
    replacements: [{ file: 'SaveButton.vue', from: '@click="save()"', to: '@click="save"' }]
  })
  const { default: SaveButton } = await importGeneratedFile<{ default: Component }>(folder, 'SaveButton.vue')

  const wrapper = mount(SaveButton)
  await wrapper.get('button').trigger('click')

  const [[received]] = log.mock.calls
  expect(received).toBeInstanceOf(Event)
  expect((received as Event).type).toBe('click')
})
