import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'hydration-mismatch-client-wins'

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

test('hydration replaces the server text with the client text and warns about the mismatch', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  document.body.innerHTML = '<div id="app"><p>Rendered on the server</p></div>'
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')

  expect(document.querySelector('#app p')?.textContent).toBe('Rendered in the browser')
  expect(warn.mock.calls.flat().join(' ')).toContain('Hydration text content mismatch')
  expect(rightOptionOf(id)).toBe('client-text-with-warning')
})
