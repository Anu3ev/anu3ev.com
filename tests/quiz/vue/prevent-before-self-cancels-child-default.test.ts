import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'prevent-before-self-cancels-child-default'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts the form with the given modifier order, clicks the link and reports whether the navigation was cancelled. */
async function clickHelpLink(modifiers: string) {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: modifiers,
    replacements: [{ file: 'HelpForm.vue', from: '@click.prevent.self', to: `@click${modifiers}` }]
  })
  const { default: HelpForm } = await importGeneratedFile<{ default: Component }>(folder, 'HelpForm.vue')

  const wrapper = mount(HelpForm, { attachTo: document.body })
  // When the click is not cancelled, jsdom prints "Not implemented: navigation to another Document"; that line is expected.
  const click = new MouseEvent('click', { bubbles: true, cancelable: true })
  wrapper.get('a').element.dispatchEvent(click)
  wrapper.unmount()

  return { navigationCancelled: click.defaultPrevented, formHandlerCalls: log.mock.calls.length }
}

test('.prevent.self cancels the link default, and the form handler does not run', async () => {
  const { navigationCancelled, formHandlerCalls } = await clickHelpLink('.prevent.self')

  expect(navigationCancelled).toBe(true)
  expect(formHandlerCalls).toBe(0)
  expect(rightOptionOf(id)).toBe('no')
})

test('the reversed order .self.prevent lets the link navigate', async () => {
  const { navigationCancelled, formHandlerCalls } = await clickHelpLink('.self.prevent')

  expect(navigationCancelled).toBe(false)
  expect(formHandlerCalls).toBe(0)
})
