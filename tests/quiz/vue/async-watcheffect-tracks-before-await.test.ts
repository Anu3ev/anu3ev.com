import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'async-watcheffect-tracks-before-await'

/** Posts the stubbed API returns, by the user id in the request URL. */
const postsByUrl: Record<string, { title: string, tag: string }[]> = {
  '/api/users/1/posts': [{ title: 'Ann on Vue', tag: 'vue' }, { title: 'Ann on CSS', tag: 'css' }],
  '/api/users/2/posts': [{ title: 'Bob on Vue', tag: 'vue' }, { title: 'Bob on CSS', tag: 'css' }]
}

const fetchMock = vi.fn(async (url: string) => ({ json: async () => postsByUrl[url] }))

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  fetchMock.mockClear()
})

test('the click on CSS does not run the effect again, the click on User 2 does', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: UserPosts } = await importGeneratedFile<{ default: object }>(folder, 'UserPosts.vue')

  const wrapper = mount(UserPosts)
  await flushPromises()

  expect(fetchMock.mock.calls).toEqual([['/api/users/1/posts']])
  expect(wrapper.get('ul').text()).toBe('Ann on Vue')

  await wrapper.get('button[title="Show CSS posts"]').trigger('click')
  await flushPromises()

  expect(fetchMock).toHaveBeenCalledTimes(1)
  expect(wrapper.get('ul').text()).toBe('Ann on Vue')

  await wrapper.get('button[title="Show user 2"]').trigger('click')
  await flushPromises()

  expect(fetchMock.mock.calls).toEqual([['/api/users/1/posts'], ['/api/users/2/posts']])
  expect(wrapper.get('ul').text()).toBe('Bob on CSS')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('only-user-2')
})
