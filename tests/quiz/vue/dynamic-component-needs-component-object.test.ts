import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'dynamic-component-needs-component-object'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts the app with one option in `:is` and returns the rendered HTML and the Vue warnings. */
async function renderWithOption(optionId: string) {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'App.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  const html = mount(App).html()
  return { html, warnings: warn.mock.calls.flat().join(' ') }
}

test('the imported component object renders PostsTab', async () => {
  const { html, warnings } = await renderWithOption('tabs-lookup')

  expect(html).toBe('<p>Posts tab</p>')
  expect(warnings).toBe('')
  expect(rightOptionOf(id)).toBe('tabs-lookup')
})

test('the name string is not registered, so Vue silently renders an empty poststab element', async () => {
  const { html, warnings } = await renderWithOption('name-string')

  expect(html).toBe('<poststab></poststab>')
  expect(warnings).toBe('')
})

test('.value on the unwrapped string gives undefined, so nothing renders', async () => {
  const { html } = await renderWithOption('tabs-lookup-value')

  expect(html).toBe('')
  expect(html).not.toContain('Posts tab')
})
