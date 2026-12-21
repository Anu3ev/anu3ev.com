import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'onmounted-runs-after-dom-created'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the template ref is null in setup and holds the div in onMounted', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: BoxLogger } = await importGeneratedFile<{ default: object }>(folder, 'BoxLogger.vue')

  const wrapper = mount(BoxLogger)

  expect(log.mock.calls).toEqual([['setup:', null], ['mounted:', wrapper.get('div').element]])
  expect(wrapper.get('div').element).toBeInstanceOf(HTMLDivElement)
  expect(rightOptionOf(id)).toBe('null-then-div')
})
