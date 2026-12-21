import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'global-properties-not-in-script-setup'
const bareCall = 'const label = $formatPrice(10)\n'
const thisCall = 'const label2 = this.$formatPrice(10)\n'

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

/** Writes PriceLabel.vue with the given script lines removed, so each call is checked on its own. */
function writeWithout({ variant, lines }: { variant: string, lines: string[] }) {
  return writeQuestionFiles({
    id,
    variant,
    replacements: lines.map(line => ({ file: 'PriceLabel.vue', from: line, to: '' }))
  })
}

test('the template call renders the formatted price', async () => {
  const folder = writeWithout({ variant: 'template-call', lines: [bareCall, thisCall] })

  await importGeneratedFile(folder, 'main.js')

  expect(document.querySelector('#app p')?.textContent).toBe('$10.00')
  expect(rightOptionOf(id)).toBe('template-only')
})

test('the bare call in <script setup> throws because $formatPrice is not a variable', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeWithout({ variant: 'bare-call', lines: [thisCall] })

  await expect(importGeneratedFile(folder, 'main.js')).rejects.toThrow('$formatPrice is not defined')
  expect(document.querySelector('#app p')).toBeNull()
})

test('this.$formatPrice in <script setup> throws because this is undefined', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeWithout({ variant: 'this-call', lines: [bareCall] })

  await expect(importGeneratedFile(folder, 'main.js')).rejects.toThrow(/reading '\$formatPrice'/)
  expect(document.querySelector('#app p')).toBeNull()
})
