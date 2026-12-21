import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-if-template-renders-no-wrapper'

test('<template v-if> renders only its children, with no wrapper element', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: InfoCard } = await importGeneratedFile<{ default: object }>(folder, 'InfoCard.vue')

  const card = mount(InfoCard).get('.card')

  expect(card.element.innerHTML).toBe(optionText({ id, optionId: 'children-only' }))
  expect(card.find('template').exists()).toBe(false)
  expect(rightOptionOf(id)).toBe('children-only')
})
