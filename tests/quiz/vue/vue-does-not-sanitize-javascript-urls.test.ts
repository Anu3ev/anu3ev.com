import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'vue-does-not-sanitize-javascript-urls'

afterEach(() => {
  vi.restoreAllMocks()
})

test('Vue sets a javascript: URL in href unchanged and logs no warning', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: UserPage } = await importGeneratedFile<{ default: object }>(folder, 'UserPage.vue')

  const wrapper = mount(UserPage)

  expect(wrapper.get('a').attributes('href')).toBe('javascript:fetch(\'/api/me\')')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('sets-it-unchanged')
})
