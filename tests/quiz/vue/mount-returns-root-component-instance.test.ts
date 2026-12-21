import { afterEach, beforeEach, expect, test } from 'vitest'
import type { ComponentPublicInstance } from 'vue'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'mount-returns-root-component-instance'

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
})

afterEach(() => {
  document.body.innerHTML = ''
})

test('mount() returns the root component instance, which has no app methods', async () => {
  const folder = writeQuestionFiles({
    id,
    replacements: [{ file: 'main.js', from: 'const vm =', to: 'export const vm =' }]
  })

  const { vm } = await importGeneratedFile<{ vm: ComponentPublicInstance & Record<string, unknown> }>(folder, 'main.js')

  expect(vm.$el).toBe(document.querySelector('#app h1'))
  expect(vm).not.toBe(document.querySelector('#app'))
  expect(vm).not.toBeInstanceOf(Promise)
  expect(vm.use).toBeUndefined()
  expect(vm.component).toBeUndefined()
  expect(rightOptionOf(id)).toBe('root-component-instance')
})
