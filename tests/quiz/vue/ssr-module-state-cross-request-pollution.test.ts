import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'ssr-module-state-cross-request-pollution'

test('two requests share the module-level ref, so the second one renders 2', async () => {
  const folder = writeQuestionFiles({ id })
  const { renderPage } = await importGeneratedFile<{ renderPage: () => Promise<string> }>(folder, 'server.js')

  const firstRequestHtml = await renderPage()
  const secondRequestHtml = await renderPage()

  expect(firstRequestHtml).toBe('<p>Visit number 1</p>')
  expect(secondRequestHtml).toBe('<p>Visit number 2</p>')
  expect(rightOptionOf(id)).toBe('two')
})
