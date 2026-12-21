import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles, type SourceReplacement } from '../support/question-files'

const id = 'v-once-on-component-skips-prop-updates'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts `CartSummary`, clicks "Add item" two times and returns the texts of the two lines. */
async function linesAfterTwoClicks({ variant, replacements = [] }: { variant: string, replacements?: SourceReplacement[] }) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: CartSummary } = await importGeneratedFile<{ default: Component }>(folder, 'CartSummary.vue')

  const wrapper = mount(CartSummary)
  const addButton = wrapper.get('button')
  await addButton.trigger('click')
  await addButton.trigger('click')

  return wrapper.findAll('p').map(line => line.text())
}

test('the v-once child keeps its first count while the cart line updates, with no warning', async () => {
  const warn = vi.spyOn(console, 'warn')

  const lines = await linesAfterTwoClicks({ variant: 'as-shown' })

  expect(lines).toEqual(['Items: 1', 'Cart: 3'])
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('items-one-cart-three')
})

test('without v-once the child gets the new count', async () => {
  const lines = await linesAfterTwoClicks({
    variant: 'without-v-once',
    replacements: [{ file: 'CartSummary.vue', from: ' v-once', to: '' }]
  })

  expect(lines).toEqual(['Items: 3', 'Cart: 3'])
  expect(lines[0]).not.toBe('Items: 1')
})
