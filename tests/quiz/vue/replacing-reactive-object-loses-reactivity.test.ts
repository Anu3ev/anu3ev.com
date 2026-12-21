import { flushPromises, mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'replacing-reactive-object-loses-reactivity'

test('assigning a new reactive array does not re-render, so the list stays empty', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: TodoList } = await importGeneratedFile<{ default: Component }>(folder, 'TodoList.vue')

  const wrapper = mount(TodoList)
  await wrapper.get('button').trigger('click')
  await flushPromises()

  expect(wrapper.findAll('li')).toHaveLength(0)
  expect(rightOptionOf(id)).toBe('no')
})

test('the fix from the explanation, a ref, shows the loaded item', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'ref',
    replacements: [
      { file: 'TodoList.vue', from: 'import { reactive } from \'vue\'', to: 'import { ref } from \'vue\'' },
      { file: 'TodoList.vue', from: 'let todos = reactive([])', to: 'const todos = ref([])' },
      { file: 'TodoList.vue', from: 'todos = reactive(await fetchTodos())', to: 'todos.value = await fetchTodos()' }
    ]
  })
  const { default: TodoList } = await importGeneratedFile<{ default: Component }>(folder, 'TodoList.vue')

  const wrapper = mount(TodoList)
  expect(wrapper.findAll('li')).toHaveLength(0)

  await wrapper.get('button').trigger('click')
  await flushPromises()
  expect(wrapper.findAll('li').map(item => item.text())).toEqual(['Buy milk'])
})
