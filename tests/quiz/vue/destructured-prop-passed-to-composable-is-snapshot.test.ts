import { flushPromises, mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'destructured-prop-passed-to-composable-is-snapshot'

/** Mounts the app, types `pinia` into the input and returns the shown results before and after typing. */
async function typeNewQuery(folder: string) {
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')
  const wrapper = mount(App)
  await flushPromises()
  const before = wrapper.findAll('li').map(item => item.text())

  await wrapper.get('input').setValue('pinia')
  await flushPromises()
  const after = wrapper.findAll('li').map(item => item.text())

  return { before, after }
}

test('the code compiles, but the search keeps the first query after typing', async () => {
  const folder = writeQuestionFiles({ id })

  const { before, after } = await typeNewQuery(folder)

  expect(before).toEqual(['Result for "vue"'])
  expect(after).toEqual(['Result for "vue"'])
  expect(rightOptionOf(id)).toBe('compiles-never-reruns')
})

test('the fix from the explanation, a getter, runs the search again', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'getter',
    replacements: [{ file: 'SearchResults.vue', from: 'useSearch(query)', to: 'useSearch(() => query)' }]
  })

  const { before, after } = await typeNewQuery(folder)

  expect(before).toEqual(['Result for "vue"'])
  expect(after).toEqual(['Result for "pinia"'])
})
