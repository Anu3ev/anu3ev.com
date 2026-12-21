import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'event-modifier-prevent'

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

/** A cancelable submit event that bubbles, like the one a browser fires. */
function submitEvent() {
  return new Event('submit', { bubbles: true, cancelable: true })
}

test('.prevent cancels the submit, while the event still bubbles and the handler runs every time', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: LoginForm } = await importGeneratedFile<{ default: object }>(folder, 'LoginForm.vue')
  const container = document.createElement('div')
  const parentListener = vi.fn()
  container.addEventListener('submit', parentListener)
  document.body.append(container)
  const form = mount(LoginForm, { attachTo: container }).get('form').element

  const firstSubmit = submitEvent()
  form.dispatchEvent(firstSubmit)
  form.dispatchEvent(submitEvent())

  expect(firstSubmit.defaultPrevented).toBe(true)
  expect(parentListener).toHaveBeenCalledTimes(2)
  expect(log).toHaveBeenCalledTimes(2)
  expect(rightOptionOf(id)).toBe('prevent-default')
})
