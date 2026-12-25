import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'composable-watcher-reads-dom-before-update'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts the list, clicks Add eggs once and returns what the watcher logged and how many items the page shows. */
async function clickOnce({ variant, replacements = [] }: { variant: string, replacements?: { file: string, from: string, to: string }[] }) {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: ShoppingList } = await importGeneratedFile<{ default: Component }>(folder, 'ShoppingList.vue')

  const wrapper = mount(ShoppingList)
  await wrapper.get('button').trigger('click')

  return { logs: log.mock.calls.flat(), shown: wrapper.findAll('li').length }
}

test('the default pre flush runs before the DOM update, so the callback logs 2', async () => {
  const { logs, shown } = await clickOnce({ variant: 'as-shown' })

  expect(logs).toEqual([2])
  expect(shown).toBe(3)
  expect(rightOptionOf(id)).toBe('two')
})

test('the fix from the explanation, flush post, logs 3', async () => {
  const { logs, shown } = await clickOnce({
    variant: 'post',
    replacements: [{ file: 'useItemCountLog.js', from: 'console.log(listElement.value.children.length)\n  })', to: 'console.log(listElement.value.children.length)\n  }, { flush: \'post\' })' }]
  })

  expect(logs).toEqual([3])
  expect(shown).toBe(3)
})
