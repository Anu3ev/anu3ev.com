import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watch-reactive-property-needs-getter'

afterEach(() => {
  vi.restoreAllMocks()
})

test('watching counter.count passes a number, so a click logs nothing and Vue warns', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: CountWatcher } = await importGeneratedFile<{ default: object }>(folder, 'CountWatcher.vue')

  const wrapper = mount(CountWatcher)
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('button').text()).toBe('1')
  expect(log).not.toHaveBeenCalled()
  expect(warn.mock.calls.flat().join(' ')).toContain('Invalid watch source')
  expect(rightOptionOf(id)).toBe('no')
})
