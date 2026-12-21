import { enableAutoUnmount, mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'with-directives-takes-directive-tuples'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.restoreAllMocks()
})

/** Imports `FocusInput` with one option's render expression at the placeholder. */
async function focusInputWithOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'FocusInput.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: FocusInput } = await importGeneratedFile<{ default: Component }>(folder, 'FocusInput.js')

  return FocusInput
}

test('withDirectives with an array of directive arrays runs the mounted hook and focuses the input', async () => {
  const FocusInput = await focusInputWithOption('tuple-array')

  const wrapper = mount(FocusInput, { attachTo: document.body })

  expect(document.activeElement).toBe(wrapper.get('input').element)
  expect(rightOptionOf(id)).toBe('tuple-array')
})

test.each([
  ['v-focus-prop', 'v-focus'],
  ['directives-prop', 'directives']
])('option %s only adds the %s attribute, so the input is not focused', async (optionId, attribute) => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const FocusInput = await focusInputWithOption(optionId)

  const wrapper = mount(FocusInput, { attachTo: document.body })

  expect(document.activeElement).not.toBe(wrapper.get('input').element)
  expect(wrapper.get('input').attributes()).toHaveProperty(attribute)
})

test('the directive object without its own array does not match the signature, so rendering fails', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const FocusInput = await focusInputWithOption('flat-array')

  expect(() => mount(FocusInput, { attachTo: document.body })).toThrow('is not iterable')
  expect(document.querySelector('input')).toBeNull()
})
