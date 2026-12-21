import { nextTick } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-plugin-outer-ref-shared-by-stores'

test('a ref created outside the plugin is shared, so changing cart.theme changes user.theme', async () => {
  document.body.innerHTML = '<div id="app"></div>'
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')
  await nextTick()
  const paragraph = document.querySelector('p')!
  expect(paragraph.textContent).toBe('User theme: light')

  document.querySelector('button')!.click()
  await nextTick()

  expect(paragraph.textContent).toBe('User theme: dark')
  expect(rightOptionOf(id)).toBe('dark')
})
