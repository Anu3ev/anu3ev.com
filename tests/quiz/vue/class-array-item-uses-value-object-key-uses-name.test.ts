import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'class-array-item-uses-value-object-key-uses-name'

test('the array item adds its value and the object key adds its own name', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: Card } = await importGeneratedFile<{ default: object }>(folder, 'Card.vue')

  const renderedClass = mount(Card).get('div').attributes('class')

  expect(renderedClass).toBe(optionText({ id, optionId: rightOptionOf(id) }))
  expect(renderedClass).not.toContain('theme')
  expect(rightOptionOf(id)).toBe('card-dark-error')
})
