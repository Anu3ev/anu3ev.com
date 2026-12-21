import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'prop-validator-receives-all-props'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts one variant of the parent and returns the rendered text and every warning. */
async function mountAndCollectWarnings({ variant, replacements = [] }: { variant: string, replacements?: { file: string, from: string, to: string }[] }) {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  const text = mount(App).get('p').text()
  return { text, warnings: warn.mock.calls.flat().join(' ') }
}

test('the validator reads max from its second argument and warns for 15 of 10', async () => {
  const { text, warnings } = await mountAndCollectWarnings({ variant: 'as-shown' })

  expect(text).toBe('15 of 10')
  expect(warnings).toContain('Invalid prop: custom validator check failed for prop "value"')
  expect(rightOptionOf(id)).toBe('yes')
})

test('a value within max passes the same validator without a warning', async () => {
  const { text, warnings } = await mountAndCollectWarnings({
    variant: 'value-in-range',
    replacements: [{ file: 'App.vue', from: ':value="15"', to: ':value="5"' }]
  })

  expect(text).toBe('5 of 10')
  expect(warnings).not.toContain('Invalid prop')
})
