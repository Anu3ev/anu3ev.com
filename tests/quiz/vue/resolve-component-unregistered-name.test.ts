import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'resolve-component-unregistered-name'

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

test('an unregistered name warns and renders an empty <buttoncounter> element', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  document.body.innerHTML = '<div id="app"></div>'
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')

  expect(document.querySelector('#app')?.innerHTML).toBe('<div><buttoncounter></buttoncounter></div>')
  expect(warn.mock.calls.flat().join(' ')).toContain('Failed to resolve component: ButtonCounter')
  expect(rightOptionOf(id)).toBe('warns-and-renders-tag')
})
