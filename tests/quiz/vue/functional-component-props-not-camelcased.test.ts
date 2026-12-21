import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles, type SourceReplacement } from '../support/question-files'

const id = 'functional-component-props-not-camelcased'

/** Mounts `App.vue` of one variant and returns the paragraph text. */
async function greetingText({ variant = 'as-shown', replacements = [] }: { variant?: string, replacements?: SourceReplacement[] } = {}) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  return mount(App).get('p').text()
}

test('without a props option, user-name stays kebab-case, so props.userName is undefined', async () => {
  const text = await greetingText()

  expect(text).toBe('Hello, undefined')
  expect(rightOptionOf(id)).toBe('hello-undefined')
})

test('declaring Greeting.props turns user-name into props.userName', async () => {
  const text = await greetingText({
    variant: 'declared-props',
    replacements: [{
      file: 'Greeting.js',
      from: 'export default function Greeting(props) {',
      to: 'Greeting.props = [\'userName\']\n\nexport default function Greeting(props) {'
    }]
  })

  expect(text).toBe('Hello, Ann')
  expect(text).not.toContain('undefined')
})
