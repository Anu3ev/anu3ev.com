import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'emitted-keeps-arguments-per-call'

test('emitted() keeps one array with all arguments for each call', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: FruitSearch } = await importGeneratedFile<{ default: Component }>(folder, 'FruitSearch.vue')
  const wrapper = mount(FruitSearch)

  await wrapper.get('button').trigger('click')
  const selectEvents = wrapper.emitted('select')

  expect(selectEvents).toEqual([['apple'], ['pear', { source: 'search' }]])
  expect(selectEvents).toHaveLength(2)
  expect(rightOptionOf(id)).toBe('array-per-call')
})
