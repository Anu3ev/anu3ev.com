import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'dom-updates-after-next-tick'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the DOM still shows 0 right after the change and 1 after nextTick', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: CounterLog } = await importGeneratedFile<{ default: object }>(folder, 'CounterLog.vue')
  const wrapper = mount(CounterLog)

  await wrapper.get('button').trigger('click')
  await flushPromises()

  expect(log.mock.calls).toEqual([['before:', '0'], ['after:', '1']])
  expect(rightOptionOf(id)).toBe('old-then-new')
})
