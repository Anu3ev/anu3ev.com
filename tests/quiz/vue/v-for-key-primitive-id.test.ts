import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-for-key-primitive-id'

/** Types into the first row, clicks Reverse and returns each row as `placeholder=value`. */
async function rowsAfterReverse(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'TodoList.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: TodoList } = await importGeneratedFile<{ default: object }>(folder, 'TodoList.vue')
  const wrapper = mount(TodoList)

  await wrapper.get('input').setValue('typed')
  await wrapper.get('button').trigger('click')

  return wrapper.findAll('input').map(input => `${input.element.placeholder}=${input.element.value}`)
}

test('todo.id keeps the typed text with its todo after Reverse', async () => {
  expect(await rowsAfterReverse('todo-id')).toEqual(['Call Ann=', 'Buy milk=typed'])
  expect(rightOptionOf(id)).toBe('todo-id')
})

test('index leaves the text in the first row, and Math.random() recreates the inputs and loses it', async () => {
  expect(await rowsAfterReverse('index')).toEqual(['Call Ann=typed', 'Buy milk='])
  expect(await rowsAfterReverse('math-random')).toEqual(['Call Ann=', 'Buy milk='])
})
