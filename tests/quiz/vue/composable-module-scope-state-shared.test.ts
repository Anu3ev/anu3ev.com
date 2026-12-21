import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'composable-module-scope-state-shared'

afterEach(() => {
  vi.restoreAllMocks()
})

test('one click on the first card shows 2 / 2 there and 2 / 1 on the second card', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  const [firstCard, secondCard] = wrapper.findAll('button')
  await firstCard.trigger('click')

  expect(firstCard.text()).toBe('2 / 2')
  expect(secondCard.text()).toBe('2 / 1')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('two-one')
})
