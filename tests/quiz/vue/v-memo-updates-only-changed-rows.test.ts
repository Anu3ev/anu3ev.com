import { mount, type VueWrapper } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-memo-updates-only-changed-rows'

interface Contact {
  id: number
  name: string
}

/**
 * Renames every contact without a render in between, then clicks row 2 in the same tick.
 * Only rows that Vue renders again show the new name, so the count of renamed rows is the count of re-rendered rows.
 */
async function countRowsRenderedOnSelect(wrapper: VueWrapper) {
  const { list } = wrapper.vm.$.setupState as { list: Contact[] }
  for (const contact of list) contact.name = 'Renamed'

  await wrapper.findAll('div')[1].trigger('click')

  return wrapper.findAll('div').filter(row => row.text() === 'Renamed').length
}

test('with v-memo, selecting row 2 renders only the two rows whose memo array changed', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: ContactList } = await importGeneratedFile<{ default: Component }>(folder, 'ContactList.vue')
  const wrapper = mount(ContactList)

  expect(await countRowsRenderedOnSelect(wrapper)).toBe(2)
  expect(wrapper.findAll('div')[1].classes()).toContain('selected')
  expect(rightOptionOf(id)).toBe('two')
})

test('without v-memo, the same update renders all 100 rows', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'without-v-memo',
    replacements: [{ file: 'ContactList.vue', from: '    v-memo="[item.id === selectedId]"\n', to: '' }]
  })
  const { default: ContactList } = await importGeneratedFile<{ default: Component }>(folder, 'ContactList.vue')
  const wrapper = mount(ContactList)

  expect(await countRowsRenderedOnSelect(wrapper)).toBe(100)
  expect(wrapper.findAll('div')).toHaveLength(100)
})
