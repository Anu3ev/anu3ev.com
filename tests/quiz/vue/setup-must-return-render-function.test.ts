import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'setup-must-return-render-function'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts `CounterButton.js` with the placeholder filled by one option's code. */
async function mountWithOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'CounterButton.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: CounterButton } = await importGeneratedFile<{ default: Component }>(folder, 'CounterButton.js')

  return mount(CounterButton)
}

test('a returned render function shows the new count after a click', async () => {
  const wrapper = await mountWithOption('return-function')
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('button').text()).toBe('1')
  expect(rightOptionOf(id)).toBe('return-function')
})

test('a returned vnode renders nothing and Vue warns', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const wrapper = await mountWithOption('return-vnode')

  expect(wrapper.find('button').exists()).toBe(false)
  expect(warn.mock.calls.flat().join(' ')).toContain('setup() should not return VNodes directly')
})

test('a render key in the returned object is only data, so the component has nothing to render', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const wrapper = await mountWithOption('return-render-key')

  expect(wrapper.find('button').exists()).toBe(false)
  expect(warn.mock.calls.flat().join(' ')).toContain('Component is missing template or render function')
})
