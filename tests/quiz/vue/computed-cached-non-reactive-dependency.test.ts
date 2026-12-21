import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'computed-cached-non-reactive-dependency'

afterEach(() => {
  vi.restoreAllMocks()
})

test('a re-render keeps the cached Date.now() value', async () => {
  vi.spyOn(Date, 'now').mockReturnValueOnce(1000).mockReturnValue(2000)
  const folder = writeQuestionFiles({ id })
  const { default: ClockText } = await importGeneratedFile<{ default: object }>(folder, 'ClockText.vue')
  const wrapper = mount(ClockText)

  await wrapper.get('button').trigger('click')

  expect(wrapper.get('button').text()).toBe('1')
  expect(wrapper.get('p').text()).toBe('1000')
  expect(rightOptionOf(id)).toBe('no')
})
