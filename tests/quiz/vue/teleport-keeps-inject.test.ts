import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'teleport-keeps-inject'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the teleported toast still injects from App, while its HTML moves to body', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App, { attachTo: document.body })
  const toast = document.body.querySelector('.toast')

  expect(toast?.textContent).toBe('Saved')
  expect(toast?.closest('.page')).toBeNull()
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('yes')
  wrapper.unmount()
})
