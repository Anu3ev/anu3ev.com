import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'render-function-ref-object'

/** Mounts `SearchField.js` with one option's render function at the placeholder; returns the wrapper and what it logged. */
async function mountWithOption(optionId: string) {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'SearchField.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: SearchField } = await importGeneratedFile<{ default: object }>(folder, 'SearchField.js')
  const wrapper = mount(SearchField)

  return { wrapper, logged: log.mock.calls.flat() }
}

afterEach(() => {
  vi.restoreAllMocks()
})

test('passing the ref object fills inputRef, so INPUT is logged', async () => {
  const { logged } = await mountWithOption('ref-object')

  expect(logged).toEqual(['INPUT'])
  expect(rightOptionOf(id)).toBe('ref-object')
})

test('a string, the ref value and a templateRef key leave inputRef empty', async () => {
  const stringRef = await mountWithOption('string-ref')
  vi.restoreAllMocks()
  const refValue = await mountWithOption('ref-value')
  vi.restoreAllMocks()
  const templateRefKey = await mountWithOption('template-ref-key')

  expect(stringRef.logged).toEqual([undefined])
  expect(refValue.logged).toEqual([undefined])
  expect(templateRefKey.logged).toEqual([undefined])
  expect(templateRefKey.wrapper.html()).toContain('templateref=')
})
