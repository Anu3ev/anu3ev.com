// @vitest-environment node
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'ssr-ignores-custom-directives'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the server ignores a directive with only a mounted hook', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'server.js')

  expect(log.mock.calls).toEqual([['<p>Pay the rent</p>']])
  expect(optionText({ id, optionId: rightOptionOf(id) })).toBe('<p>Pay the rent</p>')
  expect(warn).not.toHaveBeenCalled()
})

test('contrast: getSSRProps adds the attribute on the server', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({
    id,
    variant: 'get-ssr-props',
    replacements: [{
      file: 'vHighlight.js',
      from: '  mounted(element, binding) {',
      to: '  getSSRProps(binding) {\n    return { \'data-color\': binding.value }\n  },\n  mounted(element, binding) {'
    }]
  })

  await importGeneratedFile(folder, 'server.js')

  expect(log.mock.calls).toEqual([['<p data-color="yellow">Pay the rent</p>']])
  expect(warn).not.toHaveBeenCalled()
})
