import { flushPromises, mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'composable-getter-argument-stays-reactive'
const fetchPost = vi.fn(async () => ({ json: async () => ({ title: 'Post' }) }))

beforeEach(() => {
  vi.stubGlobal('fetch', fetchPost)
})

afterEach(() => {
  fetchPost.mockClear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Mounts `PostPage` with one option's argument, clicks "Next post" and returns every requested URL. */
async function requestedUrlsWithOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'PostView.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: PostPage } = await importGeneratedFile<{ default: Component }>(folder, 'PostPage.vue')

  const wrapper = mount(PostPage)
  await flushPromises()
  await wrapper.get('button').trigger('click')
  await flushPromises()

  return fetchPost.mock.calls.map(([url]) => url)
}

test('the getter is read inside the effect, so the click requests /posts/2', async () => {
  const warn = vi.spyOn(console, 'warn')

  const urls = await requestedUrlsWithOption('getter')

  expect(urls).toEqual(['/posts/1', '/posts/2'])
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('getter')
})

test.each(['string', 'to-value-of-getter', 'new-ref'])('option %s requests only /posts/1, even after the click', async (optionId) => {
  const urls = await requestedUrlsWithOption(optionId)

  expect(urls).toEqual(['/posts/1'])
  expect(urls).not.toContain('/posts/2')
})
