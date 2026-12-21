import { inspect } from 'node:util'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'render-to-string-returns-promise'

afterEach(() => {
  vi.restoreAllMocks()
})

test('renderToString() returns a pending Promise, so the log shows Promise { <pending> }', async () => {
  const logged: unknown[] = []
  const printed: string[] = []
  vi.spyOn(console, 'log').mockImplementation((value: unknown) => {
    logged.push(value)
    printed.push(inspect(value))
  })
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'server.js')

  expect(printed).toEqual(['Promise { <pending> }'])
  expect(await logged[0]).toBe('<button>1</button>')
  expect(rightOptionOf(id)).toBe('pending-promise')
})
