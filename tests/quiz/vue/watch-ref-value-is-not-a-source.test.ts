import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watch-ref-value-is-not-a-source'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts the logger with one option as the watch source, clicks once and returns the logged messages and warnings. */
async function clickWithSource(optionId: string) {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'CountLogger.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: CountLogger } = await importGeneratedFile<{ default: Component }>(folder, 'CountLogger.vue')

  const wrapper = mount(CountLogger)
  await wrapper.get('button').trigger('click')

  return { logs: log.mock.calls.flat(), warnings: warn.mock.calls.flat().join(' ') }
}

test('the ref itself is a valid source, so the click is logged', async () => {
  const { logs } = await clickWithSource('ref')

  expect(logs).toEqual(['count changed: 1'])
  expect(rightOptionOf(id)).toBe('ref')
})

test('count.value passes the number 0, so nothing is logged and Vue warns', async () => {
  const { logs, warnings } = await clickWithSource('ref-value')

  expect(logs).toEqual([])
  expect(warnings).toContain('Invalid watch source')
})

test('a getter that returns the ref object tracks nothing, so nothing is logged', async () => {
  const { logs, warnings } = await clickWithSource('getter-of-ref')

  expect(logs).toEqual([])
  expect(warnings).toBe('')
})
