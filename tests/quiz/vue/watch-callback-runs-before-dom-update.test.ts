import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watch-callback-runs-before-dom-update'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts the counter, clicks + once and returns what the watcher logged and what the page shows. */
async function clickOnce({ variant, replacements = [] }: { variant: string, replacements?: { file: string, from: string, to: string }[] }) {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: CountText } = await importGeneratedFile<{ default: Component }>(folder, 'CountText.vue')

  const wrapper = mount(CountText)
  await wrapper.get('button').trigger('click')

  return { logs: log.mock.calls.flat(), shown: wrapper.get('p').text() }
}

test('the default pre flush runs before the DOM update, so the callback logs 0', async () => {
  const { logs, shown } = await clickOnce({ variant: 'as-shown' })

  expect(logs).toEqual(['0'])
  expect(shown).toBe('1')
  expect(rightOptionOf(id)).toBe('no')
})

test('the fix from the explanation, flush post, logs 1', async () => {
  const { logs, shown } = await clickOnce({
    variant: 'post',
    replacements: [{ file: 'CountText.vue', from: 'console.log(paragraph.value.textContent)\n})', to: 'console.log(paragraph.value.textContent)\n}, { flush: \'post\' })' }]
  })

  expect(logs).toEqual(['1'])
  expect(shown).toBe('1')
})
