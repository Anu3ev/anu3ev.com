import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles, type SourceReplacement } from '../support/question-files'

const id = 'boolean-attribute-empty-string-included'

/** Mounts the button, optionally with another value for `isButtonDisabled`, and returns the button element. */
async function renderedButton({ variant, replacements = [] }: { variant: string, replacements?: SourceReplacement[] }) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: SendButton } = await importGeneratedFile<{ default: object }>(folder, 'SendButton.vue')
  return mount(SendButton).get('button').element
}

test('an empty string keeps the disabled attribute', async () => {
  const button = await renderedButton({ variant: 'as-shown' })

  expect(button.disabled).toBe(true)
  expect(button.getAttribute('disabled')).toBe('')
  expect(rightOptionOf(id)).toBe('yes')
})

test('false, another falsy value, removes the attribute', async () => {
  const withFalse = { file: 'SendButton.vue', from: 'const isButtonDisabled = \'\'', to: 'const isButtonDisabled = false' }
  const button = await renderedButton({ variant: 'false', replacements: [withFalse] })

  expect(button.disabled).toBe(false)
  expect(button.hasAttribute('disabled')).toBe(false)
})
