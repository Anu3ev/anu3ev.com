import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'child-mounts-before-parent'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the child finishes mounting before its parent', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  mount(App)

  expect(log.mock.calls.flat()).toEqual(['Sidebar mounted', 'App mounted'])
  expect(rightOptionOf(id)).toBe('no')
})
