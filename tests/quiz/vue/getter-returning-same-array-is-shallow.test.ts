import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'getter-returning-same-array-is-shallow'

afterEach(() => {
  vi.restoreAllMocks()
})

test('after splice only the spread and length getters fire', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: CartWatchers } = await importGeneratedFile<{ default: Component }>(folder, 'CartWatchers.vue')

  const wrapper = mount(CartWatchers)
  await wrapper.get('button').trigger('click')

  const logged = log.mock.calls.flat()
  expect(logged).toHaveLength(2)
  expect(logged).toEqual(expect.arrayContaining(['spread getter', 'length getter']))
  expect(rightOptionOf(id)).toBe('spread-and-length')
})
