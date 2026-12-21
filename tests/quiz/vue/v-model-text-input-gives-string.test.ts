import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles, type SourceReplacement } from '../support/question-files'

const id = 'v-model-text-input-gives-string'

/** Types `5` into the field and returns the paragraph text, which is `typeof age`. */
async function typeOfAgeAfterTyping({ variant, replacements = [] }: { variant: string, replacements?: SourceReplacement[] }) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: AgeField } = await importGeneratedFile<{ default: object }>(folder, 'AgeField.vue')
  const wrapper = mount(AgeField)

  await wrapper.get('input').setValue('5')
  return wrapper.get('p').text()
}

test('a text input gives a string, and only the .number modifier gives a number', async () => {
  const withNumber = { file: 'AgeField.vue', from: 'v-model="age"', to: 'v-model.number="age"' }

  expect(await typeOfAgeAfterTyping({ variant: 'as-shown' })).toBe('string')
  expect(await typeOfAgeAfterTyping({ variant: 'number-modifier', replacements: [withNumber] })).toBe('number')
  expect(rightOptionOf(id)).toBe('string')
})
