import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-model-argument-modifiers-prop-name'

/** Mounts one variant of the page, types "vue guide" and returns the paragraph text. */
async function titleAfterTyping({ variant, replacements = [] }: { variant: string, replacements?: { file: string, from: string, to: string }[] }) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  const wrapper = mount(App)
  await wrapper.get('input').setValue('vue guide')
  return wrapper.get('p').text()
}

test('v-model:title sends its modifiers in titleModifiers, so modelModifiers is empty', async () => {
  expect(await titleAfterTyping({ variant: 'as-shown' })).toBe('Title: vue guide')
  expect(rightOptionOf(id)).toBe('not-capitalized')
})

test('reading titleModifiers capitalizes the title', async () => {
  const title = await titleAfterTyping({
    variant: 'title-modifiers',
    replacements: [
      { file: 'TitleInput.vue', from: 'modelModifiers: { default', to: 'titleModifiers: { default' },
      { file: 'TitleInput.vue', from: 'props.modelModifiers.capitalize', to: 'props.titleModifiers.capitalize' }
    ]
  })

  expect(title).toBe('Title: Vue guide')
  expect(title).not.toBe('Title: vue guide')
})
