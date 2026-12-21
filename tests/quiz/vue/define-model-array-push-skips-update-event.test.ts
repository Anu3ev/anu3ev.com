import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'define-model-array-push-skips-update-event'

/** Mounts the app, clicks Add and returns the parent's text and the child's emitted model updates. */
async function clickAdd(folder: string) {
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')
  const { default: TodoList } = await importGeneratedFile<{ default: Component }>(folder, 'TodoList.vue')

  const wrapper = mount(App)
  await wrapper.get('button').trigger('click')

  return { shown: wrapper.get('p').text(), updates: wrapper.findComponent(TodoList).emitted('update:modelValue') }
}

test('push changes the parent array without an update:modelValue event', async () => {
  const { shown, updates } = await clickAdd(writeQuestionFiles({ id }))

  expect(shown).toBe('Todos: 1')
  expect(updates).toBeUndefined()
  expect(rightOptionOf(id)).toBe('changes-no-event')
})

test('assigning a new array, as the explanation says, emits the event', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'assign',
    replacements: [{ file: 'TodoList.vue', from: 'todos.value.push({ id: Date.now(), text })', to: 'todos.value = [...todos.value, { id: Date.now(), text }]' }]
  })

  const { shown, updates } = await clickAdd(folder)

  expect(shown).toBe('Todos: 1')
  expect(updates).toHaveLength(1)
})
