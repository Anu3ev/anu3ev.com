import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles, type SourceReplacement } from '../support/question-files'

const id = 'array-filter-needs-assignment'

/** Clicks Remove Foo and returns the texts of the list items. */
async function itemsAfterClick({ variant, replacements = [] }: { variant: string, replacements?: SourceReplacement[] }) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: MessageList } = await importGeneratedFile<{ default: object }>(folder, 'MessageList.vue')
  const wrapper = mount(MessageList)

  await wrapper.get('button').trigger('click')
  return wrapper.findAll('li').map(item => item.text())
}

test('filter() without assignment leaves the list unchanged, and assigning the result back removes Foo', async () => {
  const assignBack = { file: 'MessageList.vue', from: '  items.value.filter(', to: '  items.value = items.value.filter(' }

  expect(await itemsAfterClick({ variant: 'as-shown' })).toEqual(['Foo', 'Bar'])
  expect(await itemsAfterClick({ variant: 'assign-back', replacements: [assignBack] })).toEqual(['Bar'])
  expect(rightOptionOf(id)).toBe('yes')
})
