import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'ssr-setup-state-per-request'

test('a ref created in script setup is new for each request, so both requests render 1', async () => {
  const folder = writeQuestionFiles({ id })
  const { renderPage } = await importGeneratedFile<{ renderPage: () => Promise<string> }>(folder, 'server.js')

  const firstRequestHtml = await renderPage()
  const secondRequestHtml = await renderPage()

  expect(firstRequestHtml).toBe('<p>Visit number 1</p>')
  expect(secondRequestHtml).toBe('<p>Visit number 1</p>')
  expect(rightOptionOf(id)).toBe('one')
})
