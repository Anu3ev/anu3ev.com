import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-memo-skips-props-not-in-array'

/** Mounts the table from one variant folder, clicks "Update price" and returns the Coffee row text. */
async function coffeeRowAfterPriceUpdate(folder: string) {
  const { default: ProductTable } = await importGeneratedFile<{ default: Component }>(folder, 'ProductTable.vue')
  const wrapper = mount(ProductTable)

  await wrapper.get('button').trigger('click')

  return wrapper.findAll('li')[1].text()
}

test('the memo array did not change, so the row keeps the old price', async () => {
  const folder = writeQuestionFiles({ id })

  expect(await coffeeRowAfterPriceUpdate(folder)).toBe('Coffee: 8 €')
  expect(rightOptionOf(id)).toBe('no')
})

test('with the price in the memo array, the row shows the new price', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'price-in-memo',
    replacements: [{ file: 'ProductTable.vue', from: 'v-memo="[product.id === selected]"', to: 'v-memo="[product.id === selected, product.price]"' }]
  })

  expect(await coffeeRowAfterPriceUpdate(folder)).toBe('Coffee: 9 €')
  expect(rightOptionOf(id)).not.toBe('yes')
})
