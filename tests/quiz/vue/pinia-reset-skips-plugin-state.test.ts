import { nextTick } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-reset-skips-plugin-state'

/** Clicks the page button with this label and waits for the DOM update. */
async function clickButton(label: string) {
  const button = [...document.querySelectorAll('button')].find(candidate => candidate.textContent === label)
  if (!button) throw new Error(`No button "${label}"`)
  button.click()
  await nextTick()
}

test('$reset() restores email from state() but keeps the plugin state hasError', async () => {
  document.body.innerHTML = '<div id="app"></div>'
  const folder = writeQuestionFiles({ id })
  await importGeneratedFile(folder, 'main.js')
  await nextTick()
  const paragraphs = () => [...document.querySelectorAll('p')].map(paragraph => paragraph.textContent)
  expect(paragraphs()).toEqual(['Email: empty', 'Has error: false'])

  await clickButton('Fail')
  expect(paragraphs()).toEqual(['Email: ann@example.com', 'Has error: true'])
  await clickButton('Reset')

  expect(paragraphs()).toEqual(['Email: empty', 'Has error: true'])
  expect(rightOptionOf(id)).toBe('error-stays')
})
