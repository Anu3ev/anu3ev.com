import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'interpolation-escapes-v-html-does-not'

test('interpolation shows the tag as text, while v-html creates a real img element', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: CommentView } = await importGeneratedFile<{ default: object }>(folder, 'CommentView.vue')

  const wrapper = mount(CommentView)

  expect(wrapper.get('.comment-text').text()).toBe('<img src="missing.png" onerror="stealCookies()">')
  expect(wrapper.find('.comment-text img').exists()).toBe(false)
  expect(wrapper.get('.comment-html img').attributes('onerror')).toBe('stealCookies()')
  expect(rightOptionOf(id)).toBe('only-comment-html')
})
