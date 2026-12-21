import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'v-bind-same-name-shorthand'

test('a bare :src binds the variable named src', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: AppLogo } = await importGeneratedFile<{ default: object }>(folder, 'AppLogo.vue')

  const wrapper = mount(AppLogo)

  expect(wrapper.get('img').attributes('src')).toBe('/logo.png')
  expect(rightOptionOf(id)).toBe('yes')
})
