import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles, type SourceReplacement } from '../support/question-files'

const id = 'reactive-original-object-not-reactive'

/** Clicks the button once and returns its text. */
async function textAfterClick({ variant, replacements = [] }: { variant: string, replacements?: SourceReplacement[] }) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: RawCounter } = await importGeneratedFile<{ default: object }>(folder, 'RawCounter.vue')
  const wrapper = mount(RawCounter)

  await wrapper.get('button').trigger('click')
  return wrapper.get('button').text()
}

test('changing the original object does not re-render, while the same change through the proxy does', async () => {
  const throughProxy = { file: 'RawCounter.vue', from: 'raw.count++', to: 'state.count++' }

  expect(await textAfterClick({ variant: 'as-shown' })).toBe('0')
  expect(await textAfterClick({ variant: 'through-proxy', replacements: [throughProxy] })).toBe('1')
  expect(rightOptionOf(id)).toBe('zero')
})
