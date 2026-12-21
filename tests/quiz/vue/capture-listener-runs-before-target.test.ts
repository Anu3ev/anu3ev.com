import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'capture-listener-runs-before-target'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the capture listener runs first, then the link, then the bubbling nav listener', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: NavMenu } = await importGeneratedFile<{ default: Component }>(folder, 'NavMenu.vue')

  const wrapper = mount(NavMenu)
  await wrapper.get('a').trigger('click')

  expect(log.mock.calls.flat()).toEqual(['list', 'link', 'nav'])
  expect(rightOptionOf(id)).toBe('list-link-nav')
})
