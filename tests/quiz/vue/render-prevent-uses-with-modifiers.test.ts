import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'render-prevent-uses-with-modifiers'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Submits the form of `SaveForm.js` built with one option; returns whether the default was prevented and what was logged. */
async function submitWith(optionId: string) {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'SaveForm.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: SaveForm } = await importGeneratedFile<{ default: Component }>(folder, 'SaveForm.js')
  const submit = new Event('submit', { cancelable: true })

  mount(SaveForm).get('form').element.dispatchEvent(submit)

  return { defaultPrevented: submit.defaultPrevented, logs: log.mock.calls.flat() }
}

test('withModifiers(save, [\'prevent\']) prevents the submit and calls save', async () => {
  expect(await submitWith('with-modifiers-prevent')).toEqual({ defaultPrevented: true, logs: ['saved'] })
  expect(rightOptionOf(id)).toBe('with-modifiers-prevent')
})

test('onSubmitPrevent listens to a submit-prevent event, so nothing runs', async () => {
  expect(await submitWith('on-submit-prevent')).toEqual({ defaultPrevented: false, logs: [] })
  expect(rightOptionOf(id)).not.toBe('on-submit-prevent')
})

test('a plain onSubmit calls save but does not prevent the submit', async () => {
  expect(await submitWith('on-submit')).toEqual({ defaultPrevented: false, logs: ['saved'] })
  expect(rightOptionOf(id)).not.toBe('on-submit')
})
