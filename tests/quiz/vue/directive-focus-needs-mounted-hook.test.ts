import { mount } from '@vue/test-utils'
import { afterEach, expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'directive-focus-needs-mounted-hook'

afterEach(() => {
  document.body.innerHTML = ''
})

/** Mounts SearchBox into the document and returns its input. */
async function mountSearchBox(folder: string) {
  const { default: SearchBox } = await importGeneratedFile<{ default: object }>(folder, 'SearchBox.vue')
  return mount(SearchBox, { attachTo: document.body }).get('input').element
}

test('focus() in created runs before the input is in the document, so nothing gets focus', async () => {
  const input = await mountSearchBox(writeQuestionFiles({ id }))

  expect(input.isConnected).toBe(true)
  expect(document.activeElement).not.toBe(input)
  expect(rightOptionOf(id)).toBe('no')
})

test('focus() in mounted focuses the input', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'mounted-hook',
    replacements: [{ file: 'SearchBox.vue', from: 'created(el)', to: 'mounted(el)' }]
  })

  const input = await mountSearchBox(folder)

  expect(input.isConnected).toBe(true)
  expect(document.activeElement).toBe(input)
})
