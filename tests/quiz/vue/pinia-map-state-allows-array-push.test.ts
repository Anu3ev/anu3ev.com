import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-map-state-allows-array-push'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts one variant of the list, clicks "Add apple" and returns the paragraph text and every warning. */
async function clickAddApple({ variant, replacements = [] }: { variant: string, replacements?: { file: string, from: string, to: string }[] }) {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: CartList } = await importGeneratedFile<{ default: object }>(folder, 'CartList.vue')
  const wrapper = mount(CartList, { global: { plugins: [createPinia()] } })
  await wrapper.get('button').trigger('click')
  return { itemsText: wrapper.get('p').text(), warnings: warn.mock.calls.flat().join(' ') }
}

test('push() through a mapState() property changes the store array', async () => {
  const { itemsText, warnings } = await clickAddApple({ variant: 'as-shown' })

  expect(itemsText).toBe('Items: 1')
  expect(warnings).toBe('')
  expect(rightOptionOf(id)).toBe('yes')
})

test('assigning a new array to a mapState() property is blocked with a warning', async () => {
  const { itemsText, warnings } = await clickAddApple({
    variant: 'assign',
    replacements: [{ file: 'CartList.vue', from: 'this.items.push(\'apple\')', to: 'this.items = [\'apple\']' }]
  })

  expect(itemsText).toBe('Items: 0')
  expect(warnings).toContain('readonly')
})
