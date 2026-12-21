import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'emit-validator-passes-string-id'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts `FaqQuestion` from one variant of the question code and clicks its button. */
async function clickQuestion(folder: string) {
  const { default: FaqQuestion } = await importGeneratedFile<{ default: object }>(folder, 'FaqQuestion.vue')
  const wrapper = mount(FaqQuestion)
  await wrapper.get('button').trigger('click')
  return wrapper
}

test('a string id passes the validator, so Vue logs no warning', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

  const wrapper = await clickQuestion(writeQuestionFiles({ id }))

  expect(wrapper.emitted('toggle')).toEqual([[{ id: '42' }]])
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('no')
})

test('a number id fails the type check: Vue warns and still sends the event', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'number-id',
    replacements: [{ file: 'FaqQuestion.vue', from: '{ id: \'42\' }', to: '{ id: 42 }' }]
  })

  const wrapper = await clickQuestion(folder)

  expect(wrapper.emitted('toggle')).toEqual([[{ id: 42 }]])
  expect(warn.mock.calls.flat().join(' ')).toContain('Invalid event arguments: event validation failed for event "toggle"')
})
