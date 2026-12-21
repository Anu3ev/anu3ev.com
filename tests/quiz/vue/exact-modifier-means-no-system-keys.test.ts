import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'exact-modifier-means-no-system-keys'

afterEach(() => {
  vi.restoreAllMocks()
})

test('with Ctrl and Shift held, only the .ctrl handler runs', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: KeyButtons } = await importGeneratedFile<{ default: Component }>(folder, 'KeyButtons.vue')

  const wrapper = mount(KeyButtons)
  for (const button of wrapper.findAll('button')) await button.trigger('click', { ctrlKey: true, shiftKey: true })

  expect(log.mock.calls.flat()).toEqual(['ctrl'])
  expect(rightOptionOf(id)).toBe('only-ctrl')
})

test('a plain click runs only the .exact handler, so the .exact buttons do work', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: KeyButtons } = await importGeneratedFile<{ default: Component }>(folder, 'KeyButtons.vue')

  const wrapper = mount(KeyButtons)
  const [, ctrlExactButton, plainButton] = wrapper.findAll('button')
  await ctrlExactButton.trigger('click', { ctrlKey: true })
  await plainButton.trigger('click')

  expect(log.mock.calls.flat()).toEqual(['ctrl exact', 'plain'])
  expect(log).toHaveBeenCalledTimes(2)
})
