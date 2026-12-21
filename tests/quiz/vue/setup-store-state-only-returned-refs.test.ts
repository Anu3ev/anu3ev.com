import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'setup-store-state-only-returned-refs'

afterEach(() => {
  vi.restoreAllMocks()
})

test('only the returned ref becomes state: the computed is a getter and step is not seen', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: CounterView } = await importGeneratedFile<{ default: object }>(folder, 'CounterView.vue')

  const wrapper = mount(CounterView, { global: { plugins: [createPinia()] } })

  expect(log.mock.calls).toEqual([[['count']]])
  expect(optionText({ id, optionId: rightOptionOf(id) })).toBe('[\'count\']')
  expect(wrapper.text()).toBe('0')
  expect(warn).not.toHaveBeenCalled()
})
