import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'render-function-setup-expose'

/**
 * Mounts `CounterPanel.vue` with `line` at the placeholder of `ClickCounter.js`, clicks the counter once
 * and then Reset. Errors from click handlers go to an app error handler, so the test can read them;
 * an error inside `setup()` makes the mount itself throw. Returns the counter text and the handler errors.
 */
async function counterAfterReset({ variant, line }: { variant: string, line: string }) {
  const errors: unknown[] = []
  const folder = writeQuestionFiles({
    id,
    variant,
    replacements: [{ file: 'ClickCounter.js', from: '/* ??? */', to: line }]
  })
  const { default: CounterPanel } = await importGeneratedFile<{ default: object }>(folder, 'CounterPanel.vue')
  const collectError = (error: unknown) => {
    errors.push(error)
  }
  const wrapper = mount(CounterPanel, { global: { config: { errorHandler: collectError } } })

  await wrapper.get('button[title="Add one"]').trigger('click')
  await wrapper.get('button[title="Reset the counter"]').trigger('click')

  return { counterText: wrapper.get('button[title="Add one"]').text(), errors }
}

afterEach(() => {
  vi.restoreAllMocks()
})

test('expose({ reset }) lets the parent reset the counter through the template ref', async () => {
  const warn = vi.spyOn(console, 'warn')
  const { counterText, errors } = await counterAfterReset({ variant: 'expose', line: optionText({ id, optionId: 'expose' }) })

  expect(counterText).toBe('0')
  expect(errors).toEqual([])
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('expose')
})

test('with no line, reset is not public, so the Reset click fails and the count stays 1', async () => {
  const { counterText, errors } = await counterAfterReset({ variant: 'no-line', line: '' })

  expect(counterText).toBe('1')
  expect(String(errors[0])).toContain('reset is not a function')
})

test('defineExpose is not defined in a plain .js file, and this is undefined in setup(), so mounting fails', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})

  await expect(counterAfterReset({ variant: 'define-expose', line: optionText({ id, optionId: 'define-expose' }) }))
    .rejects.toThrow(new ReferenceError('defineExpose is not defined'))
  await expect(counterAfterReset({ variant: 'assign-to-this', line: optionText({ id, optionId: 'assign-to-this' }) }))
    .rejects.toThrow(TypeError)
})
