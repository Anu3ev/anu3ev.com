import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'on-server-prefetch-is-awaited'

afterEach(() => {
  vi.unstubAllGlobals()
})

test('the server renderer waits for onServerPrefetch, so the HTML already has the name', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ json: () => Promise.resolve({ name: 'Ann' }) })
  vi.stubGlobal('fetch', fetchMock)
  const folder = writeQuestionFiles({ id })
  const { renderPage } = await importGeneratedFile<{ renderPage: () => Promise<string> }>(folder, 'server.js')

  const html = await renderPage()

  expect(html).toBe('<p>Ann</p>')
  expect(fetchMock).toHaveBeenCalledOnce()
  expect(rightOptionOf(id)).toBe('with-data')
})
