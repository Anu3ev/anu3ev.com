import { flushPromises, mount } from '@vue/test-utils'
import { isReactive, type Component } from 'vue'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'shallow-ref-for-large-replaced-lists'
const logRows = Array.from({ length: 10_000 }, (_, index) => ({ id: index, message: `Log ${index}` }))

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(logRows))))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

/** Mounts `LogTable.vue` with one declaration, clicks Reload and waits for the rows. */
async function reloadWith(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'LogTable.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: LogTable } = await importGeneratedFile<{ default: Component }>(folder, 'LogTable.vue')
  const wrapper = mount(LogTable)

  await wrapper.get('button').trigger('click')
  await flushPromises()

  const { rows } = wrapper.vm.$.setupState as { rows: object[] }
  return { counter: wrapper.get('p').text(), firstRowIsProxy: isReactive(rows[0]) }
}

test('shallowRef updates on each replacement and leaves the rows as plain objects', async () => {
  expect(await reloadWith('shallow-ref')).toEqual({ counter: 'Rows: 10000', firstRowIsProxy: false })
  expect(rightOptionOf(id)).toBe('shallow-ref')
})

test('ref also updates, but wraps every row in a deep reactive proxy', async () => {
  expect(await reloadWith('ref')).toEqual({ counter: 'Rows: 10000', firstRowIsProxy: true })
  expect(rightOptionOf(id)).not.toBe('ref')
})
