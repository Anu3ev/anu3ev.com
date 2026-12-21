import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watch-callback-runs-once-per-change'

afterEach(() => {
  vi.restoreAllMocks()
})

test('watch skips the creation and runs once per click: 2 times', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: QueryLogger } = await importGeneratedFile<{ default: Component }>(folder, 'QueryLogger.vue')

  const wrapper = mount(QueryLogger)
  expect(log).not.toHaveBeenCalled()

  const [vueButton, piniaButton] = wrapper.findAll('button')
  await vueButton.trigger('click')
  await piniaButton.trigger('click')

  expect(log.mock.calls).toEqual([['vue'], ['pinia']])
  expect(rightOptionOf(id)).toBe('two-times')
})
