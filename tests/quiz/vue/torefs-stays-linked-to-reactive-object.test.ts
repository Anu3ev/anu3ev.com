import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'torefs-stays-linked-to-reactive-object'

test('a ref from toRefs reads the reactive property, so the paragraph shows Bob', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: UserName } = await importGeneratedFile<{ default: Component }>(folder, 'UserName.vue')

  const wrapper = mount(UserName)
  expect(wrapper.get('p').text()).toBe('Ann')

  await wrapper.get('button').trigger('click')
  expect(wrapper.get('p').text()).toBe('Bob')
  expect(rightOptionOf(id)).toBe('yes')
})

test('plain destructuring without toRefs keeps showing Ann', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'plain-destructure',
    replacements: [{ file: 'UserName.vue', from: 'const { name } = toRefs(state)', to: 'const { name } = state' }]
  })
  const { default: UserName } = await importGeneratedFile<{ default: Component }>(folder, 'UserName.vue')

  const wrapper = mount(UserName)
  expect(wrapper.get('p').text()).toBe('Ann')

  await wrapper.get('button').trigger('click')
  expect(wrapper.get('p').text()).toBe('Ann')
})
