import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-else-must-follow-v-if'

test('a v-else after another element is a compile error', async () => {
  const folder = writeQuestionFiles({ id })

  await expect(importGeneratedFile(folder, 'ArticleTitle.vue')).rejects.toThrow(/v-else\/v-else-if has no adjacent v-if or v-else-if/)
  expect(rightOptionOf(id)).toBe('compile-error')
})

test('the same template compiles when v-else comes right after v-if', async () => {
  const elseRightAfterIf = {
    file: 'ArticleTitle.vue',
    from: '  <p>Read more below.</p>\n  <h1 v-else>Oh no</h1>',
    to: '  <h1 v-else>Oh no</h1>\n  <p>Read more below.</p>'
  }
  const folder = writeQuestionFiles({ id, variant: 'else-after-if', replacements: [elseRightAfterIf] })
  const { default: ArticleTitle } = await importGeneratedFile<{ default: object }>(folder, 'ArticleTitle.vue')

  const wrapper = mount(ArticleTitle)

  expect(wrapper.get('h1').text()).toBe('Oh no')
  expect(wrapper.get('p').text()).toBe('Read more below.')
})
