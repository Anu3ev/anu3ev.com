import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watch-immediate-has-no-old-value'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the immediate run has no old value, and the rename logs the change', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: NameLogger } = await importGeneratedFile<{ default: Component }>(folder, 'NameLogger.vue')

  const wrapper = mount(NameLogger)
  expect(log.mock.calls.flat()).toEqual(['undefined -> Ann'])

  await wrapper.get('button').trigger('click')
  expect(log.mock.calls.flat()).toEqual(['undefined -> Ann', 'Ann -> Bob'])
  expect(rightOptionOf(id)).toBe('undefined-then-change')
})
