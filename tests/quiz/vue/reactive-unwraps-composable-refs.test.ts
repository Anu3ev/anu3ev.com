import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'reactive-unwraps-composable-refs'

afterEach(() => {
  vi.restoreAllMocks()
})

test('counter.count logs the unwrapped number 1 after increment()', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: CounterLog } = await importGeneratedFile<{ default: Component }>(folder, 'CounterLog.vue')

  const wrapper = mount(CounterLog)

  expect(log.mock.calls).toEqual([[1]])
  expect(wrapper.text()).toBe('1')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('one')
})
