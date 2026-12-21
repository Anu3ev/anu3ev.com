import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'define-props-cannot-use-local-variables'

test('the compiler rejects a defineProps() argument that uses a local variable', async () => {
  const folder = writeQuestionFiles({ id })

  await expect(importGeneratedFile(folder, 'StatusBadge.vue')).rejects.toThrow('cannot reference locally declared variables')
  expect(rightOptionOf(id)).toBe('no')
})

test('the same list imported from its own file compiles and works', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'imported-list',
    replacements: [{ file: 'StatusBadge.vue', from: 'const statuses = [\'success\', \'warning\', \'danger\']', to: 'import { statuses } from \'./statuses.js\'' }],
    extraFiles: { 'statuses.js': 'export const statuses = [\'success\', \'warning\', \'danger\']' }
  })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')

  const badge = mount(App).get('span')

  expect(badge.text()).toBe('success')
  expect(badge.classes()).toContain('success')
})
