import { mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'define-emits-in-script-setup'

/** Mounts the button with one option in `onClick()`, clicks it and returns the emitted `save` events and the caught errors. */
async function clickWithOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'SaveButton.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: SaveButton } = await importGeneratedFile<{ default: object }>(folder, 'SaveButton.vue')
  const errorHandler = vi.fn()
  const wrapper = mount(SaveButton, { global: { config: { errorHandler } } })

  await wrapper.get('button').trigger('click')
  return { saveEvents: wrapper.emitted('save'), errors: errorHandler.mock.calls.map(([error]) => error) }
}

test('the function from defineEmits() emits save', async () => {
  const { saveEvents, errors } = await clickWithOption('emit-function')

  expect(saveEvents).toHaveLength(1)
  expect(errors).toEqual([])
  expect(rightOptionOf(id)).toBe('emit-function')
})

test('$emit does not exist in <script setup>', async () => {
  const { saveEvents, errors } = await clickWithOption('dollar-emit')

  expect(saveEvents).toBeUndefined()
  expect(String(errors[0])).toMatch(/ReferenceError: \$emit is not defined/)
})

test('this is undefined in <script setup>', async () => {
  const { saveEvents, errors } = await clickWithOption('this-emit')

  expect(saveEvents).toBeUndefined()
  expect(String(errors[0])).toMatch(/TypeError: Cannot read properties of undefined \(reading '\$emit'\)/)
})
