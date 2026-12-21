import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'render-function-as-second-argument-is-default-slot'

test('a function as the second argument of h() fills the default slot', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: CardPage } = await importGeneratedFile<{ default: Component }>(folder, 'CardPage.js')

  const wrapper = mount(CardPage)

  expect(wrapper.get('section').html()).toContain('<p>Body</p>')
  expect(wrapper.text()).not.toContain('Empty card')
  expect(rightOptionOf(id)).toBe('yes')
})
