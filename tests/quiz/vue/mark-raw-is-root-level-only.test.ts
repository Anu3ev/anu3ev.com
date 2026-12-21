import { afterEach, expect, test, vi } from 'vitest'
import { isReactive } from 'vue'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'mark-raw-is-root-level-only'

afterEach(() => {
  vi.restoreAllMocks()
})

test('foo.nested is raw and bar.nested is its proxy, so the comparison logs false', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'identity.js')

  expect(log).toHaveBeenCalledExactlyOnceWith(false)
  expect(rightOptionOf(id)).toBe('false')
})

test('the nested object becomes reactive when read through bar', async () => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'exported',
    replacements: [{ file: 'identity.js', from: 'console.log(foo.nested === bar.nested)', to: 'export { foo, bar }' }]
  })
  const { foo, bar } = await importGeneratedFile<{ foo: { nested: object }, bar: { nested: object } }>(folder, 'identity.js')

  expect(isReactive(foo.nested)).toBe(false)
  expect(isReactive(bar.nested)).toBe(true)
})
