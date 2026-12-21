import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'shallow-ref-updates-on-new-value'

/** Mounts `RowTable.vue` from one variant folder, clicks "Add row" and returns the counter text. */
async function counterAfterAddRow(folder: string) {
  const { default: RowTable } = await importGeneratedFile<{ default: Component }>(folder, 'RowTable.vue')
  const wrapper = mount(RowTable)

  await wrapper.get('button').trigger('click')

  return wrapper.get('p').text()
}

test('assigning a new array to shallowRef.value renders Rows: 1', async () => {
  const folder = writeQuestionFiles({ id })

  expect(await counterAfterAddRow(folder)).toBe('Rows: 1')
  expect(rightOptionOf(id)).toBe('yes')
})

test('a push into the old array does not render', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'push',
    replacements: [{ file: 'RowTable.vue', from: 'rows.value = [...rows.value, `Row ${rows.value.length + 1}`]', to: 'rows.value.push(\'Row 1\')' }]
  })

  expect(await counterAfterAddRow(folder)).toBe('Rows: 0')
  expect(rightOptionOf(id)).not.toBe('no')
})
