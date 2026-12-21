import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'store-to-refs-skips-actions'

/** Mounts the button with one option's line in place of the placeholder; errors from handlers go to `errorHandler`. */
async function mountWith(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'CounterButton.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: CounterButton } = await importGeneratedFile<{ default: object }>(folder, 'CounterButton.vue')
  const errorHandler = vi.fn()
  const wrapper = mount(CounterButton, { global: { plugins: [createPinia()], config: { errorHandler } } })
  return { wrapper, errorHandler }
}

test('an action destructured from the store adds 1 on click', async () => {
  const { wrapper, errorHandler } = await mountWith('from-store')

  await wrapper.get('button').trigger('click')

  expect(wrapper.get('button').text()).toBe('Count: 1')
  expect(errorHandler).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('from-store')
})

test('storeToRefs() skips the action, so the click throws a TypeError', async () => {
  const { wrapper, errorHandler } = await mountWith('from-store-to-refs')

  await wrapper.get('button').trigger('click')

  expect(wrapper.get('button').text()).toBe('Count: 0')
  expect(errorHandler).toHaveBeenCalledOnce()
  expect(errorHandler.mock.calls[0][0]).toBeInstanceOf(TypeError)
})
