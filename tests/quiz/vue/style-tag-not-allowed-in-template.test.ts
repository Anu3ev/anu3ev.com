import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'style-tag-not-allowed-in-template'

test('the SFC compiler rejects a <style> tag inside the template', async () => {
  const folder = writeQuestionFiles({ id })

  await expect(importGeneratedFile(folder, 'ThemePreview.vue')).rejects.toThrow('Tags with side effect (<script> and <style>) are ignored')
  expect(rightOptionOf(id)).toBe('compile-error')
})

test('without the <style> tag the same component compiles and renders', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'without-style-tag',
    replacements: [{ file: 'ThemePreview.vue', from: '    <style>{{ userProvidedStyles }}</style>\n', to: '' }]
  })
  const { default: ThemePreview } = await importGeneratedFile<{ default: object }>(folder, 'ThemePreview.vue')
  const wrapper = mount(ThemePreview, { props: { userProvidedStyles: 'p { color: red }' } })

  expect(wrapper.text()).toBe('Preview')
  expect(wrapper.find('style').exists()).toBe(false)
})
