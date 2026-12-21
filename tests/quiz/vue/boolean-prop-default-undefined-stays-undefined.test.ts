import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'boolean-prop-default-undefined-stays-undefined'

const defaultOption = `    type: Boolean,
    default: undefined`

/** Mounts one variant of the page and returns the paragraph text. */
async function paragraphOf({ variant, replacements = [] }: { variant: string, replacements?: { file: string, from: string, to: string }[] }) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  return mount(App).get('p').text()
}

test('default: undefined keeps an absent Boolean prop undefined', async () => {
  expect(await paragraphOf({ variant: 'as-shown' })).toBe('Not set')
  expect(rightOptionOf(id)).toBe('not-set')
})

test('without a default the absent Boolean prop is cast to false', async () => {
  const text = await paragraphOf({
    variant: 'no-default',
    replacements: [{ file: 'ToggleState.vue', from: defaultOption, to: '    type: Boolean' }]
  })

  expect(text).toBe('false')
  expect(text).not.toBe('Not set')
})
