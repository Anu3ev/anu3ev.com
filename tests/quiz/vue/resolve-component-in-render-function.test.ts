import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'resolve-component-in-render-function'

/**
 * Runs `main.js` with one option's line at the placeholder of `StatusLine.js`, which also imports
 * `resolveComponent` as the question allows. Returns the HTML the app renders into `#app`.
 */
async function renderWithOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [
      { file: 'StatusLine.js', from: '/* ??? */', to: optionText({ id, optionId }) },
      { file: 'StatusLine.js', from: 'import { h } from \'vue\'', to: 'import { h, resolveComponent } from \'vue\'' }
    ]
  })

  await importGeneratedFile(folder, 'main.js')

  return document.querySelector('#app')?.innerHTML
}

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
})

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

test('resolveComponent() finds the globally registered BaseBadge', async () => {
  const warn = vi.spyOn(console, 'warn')

  expect(await renderWithOption('resolve-component')).toBe('<p>Order 15 <span class="badge">New</span></p>')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('resolve-component')
})

test('a string type renders an HTML tag, not the component', async () => {
  expect(await renderWithOption('pascal-case-string')).toBe('<p>Order 15 <basebadge label="New"></basebadge></p>')
  document.body.innerHTML = '<div id="app"></div>'
  expect(await renderWithOption('kebab-case-string')).toBe('<p>Order 15 <base-badge label="New"></base-badge></p>')
})

test('an object with only a name is a new empty component, and Vue warns', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

  expect(await renderWithOption('name-only-object')).not.toContain('class="badge"')
  expect(warn.mock.calls[0]?.[0]).toContain('Component is missing template or render function')
})
