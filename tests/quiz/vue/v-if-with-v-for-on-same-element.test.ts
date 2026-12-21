import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-if-with-v-for-on-same-element'

afterEach(() => {
  vi.restoreAllMocks()
})

test('v-if runs before v-for, so reading todo.done throws during render', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: OpenTodos } = await importGeneratedFile<{ default: object }>(folder, 'OpenTodos.vue')

  expect(() => mount(OpenTodos)).toThrow(/reading 'done'/)
  expect(warn.mock.calls.flat().join(' ')).toContain('Property "todo" was accessed during render but is not defined')
  expect(rightOptionOf(id)).toBe('render-error')
})

test('the fix with a template wrapper shows only the open todo', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'template-wrapper',
    replacements: [{
      file: 'OpenTodos.vue',
      from: '<li v-for="todo in todos" v-if="!todo.done" :key="todo.id">{{ todo.text }}</li>',
      to: '<template v-for="todo in todos" :key="todo.id"><li v-if="!todo.done">{{ todo.text }}</li></template>'
    }]
  })
  const { default: OpenTodos } = await importGeneratedFile<{ default: object }>(folder, 'OpenTodos.vue')

  const items = mount(OpenTodos).findAll('li').map(item => item.text())

  expect(items).toEqual(['Call Ann'])
  expect(items).not.toContain('Buy milk')
})
