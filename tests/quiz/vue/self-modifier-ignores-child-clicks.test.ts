import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'self-modifier-ignores-child-clicks'

afterEach(() => {
  vi.restoreAllMocks()
})

test('a click on the image is skipped by .self, while a click on the backdrop closes', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: PhotoModal } = await importGeneratedFile<{ default: Component }>(folder, 'PhotoModal.vue')

  const wrapper = mount(PhotoModal)
  await wrapper.get('img').trigger('click')
  expect(log).not.toHaveBeenCalled()

  await wrapper.get('.backdrop').trigger('click')
  expect(log.mock.calls).toEqual([['closed']])
  expect(rightOptionOf(id)).toBe('no')
})
