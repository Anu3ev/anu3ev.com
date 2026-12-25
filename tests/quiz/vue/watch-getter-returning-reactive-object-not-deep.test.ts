import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watch-getter-returning-reactive-object-not-deep'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts the filters, clicks the button once and returns what was logged and what the page shows. */
async function clickOnce({ variant, replacements = [] }: { variant: string, replacements?: { file: string, from: string, to: string }[] }) {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: ProductFilters } = await importGeneratedFile<{ default: Component }>(folder, 'ProductFilters.vue')

  const wrapper = mount(ProductFilters)
  await wrapper.get('button').trigger('click')

  return { logs: log.mock.calls.flat(), shown: wrapper.get('p').text() }
}

test('the getter returns the same object after the click, so nothing is logged', async () => {
  const { logs, shown } = await clickOnce({ variant: 'as-shown' })

  expect(logs).toEqual([])
  expect(shown).toBe('blue L')
  expect(rightOptionOf(id)).toBe('zero-times')
})

test('the fixes from the explanation, the object itself or deep: true, log once for both changes', async () => {
  const objectItself = await clickOnce({
    variant: 'object-itself',
    replacements: [{ file: 'ProductFilters.vue', from: 'useFilterLog(() => filters)', to: 'useFilterLog(filters)' }]
  })
  vi.restoreAllMocks()
  const deep = await clickOnce({
    variant: 'deep',
    replacements: [{ file: 'useFilterLog.js', from: 'console.log(\'filters changed\')\n  })', to: 'console.log(\'filters changed\')\n  }, { deep: true })' }]
  })

  expect(objectItself.logs).toEqual(['filters changed'])
  expect(deep.logs).toEqual(['filters changed'])
})
