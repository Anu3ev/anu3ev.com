import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'template-does-not-unwrap-nested-ref'

test('a ref inside a plain object is not unwrapped, so the maths gives NaN', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: ProductPrice } = await importGeneratedFile<{ default: Component }>(folder, 'ProductPrice.vue')

  const wrapper = mount(ProductPrice)

  expect(wrapper.get('p').text()).toBe('NaN')
  expect(rightOptionOf(id)).toBe('nan')
})

/** Mounts the price component with another template expression and returns the paragraph text. */
async function renderExpression({ variant, expression }: { variant: string, expression: string }) {
  const folder = writeQuestionFiles({
    id,
    variant,
    replacements: [{ file: 'ProductPrice.vue', from: 'product.price * 2', to: expression }]
  })
  const { default: ProductPrice } = await importGeneratedFile<{ default: Component }>(folder, 'ProductPrice.vue')

  return mount(ProductPrice).get('p').text()
}

test('the wrong options come from other expressions: + joins as text, .value gives 20', async () => {
  expect(await renderExpression({ variant: 'plus', expression: 'product.price + 2' })).toBe('[object Object]2')
  expect(await renderExpression({ variant: 'value', expression: 'product.price.value * 2' })).toBe('20')
})
