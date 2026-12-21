import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'ref-value-in-script-not-template'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts the counter with one option in `increment()`, clicks once and returns the button text and the caught errors. */
async function clickWithOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'CounterButton.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: CounterButton } = await importGeneratedFile<{ default: object }>(folder, 'CounterButton.vue')
  const errorHandler = vi.fn()
  const wrapper = mount(CounterButton, { global: { config: { errorHandler } } })

  await wrapper.get('button').trigger('click')
  return { text: wrapper.get('button').text(), errors: errorHandler.mock.calls.map(([error]) => error) }
}

test('count.value++ changes the ref, so the button shows 1', async () => {
  const { text, errors } = await clickWithOption('count-value-increment')

  expect(text).toBe('1')
  expect(errors).toEqual([])
  expect(rightOptionOf(id)).toBe('count-value-increment')
})

test.each(['count-increment', 'count-reassign'])('%s assigns to a const and throws a TypeError', async (optionId) => {
  const { text, errors } = await clickWithOption(optionId)

  expect(text).toBe('0')
  expect(String(errors[0])).toMatch(/TypeError: Assignment to constant variable/)
})
