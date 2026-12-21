import { flushPromises, mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { nextTick } from 'vue'
import type { Router } from 'vue-router'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'param-change-reuses-route-component'

test('moving from /posts/5 to /posts/6 reuses PostPage, so it still shows Post 5', async () => {
  const folder = writeQuestionFiles({
    id,
    replacements: [
      { file: 'router.js', from: 'import { createRouter, createWebHistory }', to: 'import { createRouter, createMemoryHistory }' },
      { file: 'router.js', from: 'history: createWebHistory()', to: 'history: createMemoryHistory()' }
    ]
  })
  const { default: router } = await importGeneratedFile<{ default: Router }>(folder, 'router.js')
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  await router.push('/posts/5')
  const wrapper = mount(App, { global: { plugins: [router] } })
  await nextTick()
  expect(wrapper.get('p').text()).toBe('Post 5')

  await wrapper.get('a').trigger('click')
  await flushPromises()

  expect(router.currentRoute.value.path).toBe('/posts/6')
  expect(wrapper.get('p').text()).toBe('Post 5')
  expect(rightOptionOf(id)).toBe('no')
})
