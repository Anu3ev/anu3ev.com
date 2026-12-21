import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles, type SourceReplacement } from '../support/question-files'

const id = 'v-bind-object-merge-last-wins'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts `PostPage` and returns the heading text. */
async function headingOfPostPage({ variant, replacements = [] }: { variant: string, replacements?: SourceReplacement[] }) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: PostPage } = await importGeneratedFile<{ default: Component }>(folder, 'PostPage.vue')

  return mount(PostPage).get('h2').text()
}

test('v-bind="post" written after title="Draft" wins, with no warning', async () => {
  const warn = vi.spyOn(console, 'warn')

  const heading = await headingOfPostPage({ variant: 'as-shown' })

  expect(heading).toBe('Published')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('published')
})

test('title="Draft" written after v-bind="post" wins', async () => {
  const heading = await headingOfPostPage({
    variant: 'title-last',
    replacements: [{ file: 'PostPage.vue', from: 'title="Draft" v-bind="post"', to: 'v-bind="post" title="Draft"' }]
  })

  expect(heading).toBe('Draft')
  expect(heading).not.toContain('Published')
})
