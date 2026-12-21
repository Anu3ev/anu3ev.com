import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'render-scoped-slot-is-function-of-slot-props'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Loads `ShoppingPage.js` with the placeholder filled by one option's code. */
async function pageWithOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'ShoppingPage.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: ShoppingPage } = await importGeneratedFile<{ default: Component }>(folder, 'ShoppingPage.js')

  return ShoppingPage
}

test('a slot function that takes item from the slot props renders <li>Milk</li>', async () => {
  const wrapper = mount(await pageWithOption('destructured-slot-props'))

  expect(wrapper.get('ul').html()).toContain('<li>Milk</li>')
  expect(rightOptionOf(id)).toBe('destructured-slot-props')
})

test('a vnode built outside a slot function throws a ReferenceError', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const ShoppingPage = await pageWithOption('vnode-instead-of-function')

  expect(() => mount(ShoppingPage)).toThrow(ReferenceError)
  expect(() => mount(ShoppingPage)).toThrow('item is not defined')
})

test('a slot function that treats the whole slot props object as the item renders an empty <li>', async () => {
  const wrapper = mount(await pageWithOption('whole-slot-props'))

  expect(wrapper.get('ul').html()).toContain('<li></li>')
  expect(wrapper.text()).not.toContain('Milk')
})
