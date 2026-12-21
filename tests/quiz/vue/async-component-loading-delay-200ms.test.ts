import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'async-component-loading-delay-200ms'

/** Moves the fake clock forward and lets Vue apply the updates that follow. */
async function advanceClock(milliseconds: number) {
  vi.advanceTimersByTime(milliseconds)
  await flushPromises()
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test('the spinner waits for the default 200 ms delay, and the chart replaces it at 1000 ms', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: SalesPage } = await importGeneratedFile<{ default: object }>(folder, 'SalesPage.vue')
  const wrapper = mount(SalesPage)

  await advanceClock(100)
  expect(wrapper.get('section').text()).toBe('')

  await advanceClock(200)
  expect(wrapper.get('section').text()).toBe('Loading…')

  await advanceClock(700)
  expect(wrapper.get('section').text()).toBe('Sales chart')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('empty-then-loading')
})
