import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'with-defaults-array-needs-factory'

/** Mounts two copies of `TagList.vue` and tells whether their default `tags` arrays are the same object. */
async function defaultArrayIsShared(folder: string) {
  const { default: TagList } = await importGeneratedFile<{ default: Component }>(folder, 'TagList.vue')

  return mount(TagList).props('tags') === mount(TagList).props('tags')
}

test('tags: [] fails the type check and shares one array between instances', async () => {
  const folder = writeQuestionFiles({ id })
  const typeCheck = typeCheckFolder(folder)

  expect(typeCheck.status).not.toBe(0)
  expect(typeCheck.output).toContain('TagList.vue(3,3): error TS2322: Type \'never[]\' is not assignable to type \'InferDefault')
  expect(await defaultArrayIsShared(folder)).toBe(true)
  expect(rightOptionOf(id)).toBe('no')
})

test('tags: () => [] passes the type check and gives each instance its own array', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'factory',
    replacements: [{ file: 'TagList.vue', from: 'tags: []', to: 'tags: () => []' }]
  })
  const typeCheck = typeCheckFolder(folder)

  expect(typeCheck).toEqual({ output: '', status: 0 })
  expect(await defaultArrayIsShared(folder)).toBe(false)
})
