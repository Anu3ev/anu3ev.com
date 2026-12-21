import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'options-provide-computed-for-reactivity'

/** Mounts `MessageProvider.vue` with one option's `provide`, clicks Bye and returns the child's text. */
async function childTextAfterClick(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'MessageProvider.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: MessageProvider } = await importGeneratedFile<{ default: object }>(folder, 'MessageProvider.vue')
  const wrapper = mount(MessageProvider)

  await wrapper.get('button').trigger('click')

  return wrapper.get('p').text()
}

afterEach(() => {
  vi.restoreAllMocks()
})

test('a provided computed keeps the link, so the child shows bye! after the click', async () => {
  const warn = vi.spyOn(console, 'warn')

  expect(await childTextAfterClick('computed')).toBe('bye!')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('computed')
})

test('a plain value and a new ref stay hello!, and a getter function is printed as a function', async () => {
  expect(await childTextAfterClick('plain-value')).toBe('hello!')
  expect(await childTextAfterClick('new-ref')).toBe('hello!')

  const getterText = await childTextAfterClick('getter-function')

  expect(getterText).toContain('=>')
  expect(getterText).not.toBe('bye!')
})
