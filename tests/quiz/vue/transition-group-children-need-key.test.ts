import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'transition-group-children-need-key'
const missingKeyWarning = '<TransitionGroup> children must be keyed'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts the todo list with the real `<TransitionGroup>`; Vue Test Utils stubs it by default. */
async function mountTodoList(folder: string) {
  const { default: TodoList } = await importGeneratedFile<{ default: object }>(folder, 'TodoList.vue')
  return mount(TodoList, { global: { stubs: { 'transition-group': false } } })
}

test('children without a key make Vue warn, while tag="ul" renders the wrapper', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

  const wrapper = await mountTodoList(writeQuestionFiles({ id }))

  expect(warn.mock.calls.flat().join(' ')).toContain(missingKeyWarning)
  expect(wrapper.element.tagName).toBe('UL')
  expect(wrapper.findAll('li')).toHaveLength(2)
  expect(rightOptionOf(id)).toBe('missing-key')
})

test('adding :key="todo.id" removes the warning', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'keyed',
    replacements: [{ file: 'TodoList.vue', from: '<li v-for="todo in todos">', to: '<li v-for="todo in todos" :key="todo.id">' }]
  })

  const wrapper = await mountTodoList(folder)

  expect(warn.mock.calls.flat().join(' ')).not.toContain(missingKeyWarning)
  expect(wrapper.findAll('li').map(item => item.text())).toEqual(['Buy milk', 'Call Ann'])
})
