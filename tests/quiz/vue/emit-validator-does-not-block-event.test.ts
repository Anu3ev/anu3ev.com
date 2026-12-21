import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'emit-validator-does-not-block-event'

afterEach(() => {
  vi.restoreAllMocks()
})

test('a failed emit validator warns, and the parent listener still runs with the payload', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: ItemList } = await importGeneratedFile<{ default: Component }>(folder, 'ItemList.vue')

  await mount(ItemList).get('button').trigger('click')

  expect(warn.mock.calls.flat().join(' ')).toContain('Invalid event arguments: event validation failed for event "delete".')
  expect(log).toHaveBeenCalledExactlyOnceWith('Deleting', 'abc')
  expect(rightOptionOf(id)).toBe('yes')
})
