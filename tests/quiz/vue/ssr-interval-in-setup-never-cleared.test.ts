// @vitest-environment node
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'ssr-interval-in-setup-never-cleared'
const requestCount = 1000

afterEach(() => {
  vi.useRealTimers()
})

test('every server render starts an interval in setup, and unmount hooks never clear it', async () => {
  vi.useFakeTimers()
  const folder = writeQuestionFiles({ id })
  const { handleRequest } = await importGeneratedFile<{ handleRequest: () => Promise<string> }>(folder, 'server.js')

  const pages = []
  for (let request = 0; request < requestCount; request++) pages.push(await handleRequest())

  expect(pages[0]).toContain('<p>Time: ')
  expect(vi.getTimerCount()).toBe(requestCount)
  expect(rightOptionOf(id)).toBe('one-thousand')
})
