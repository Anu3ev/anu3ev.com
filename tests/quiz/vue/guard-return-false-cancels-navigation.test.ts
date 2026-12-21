import { flushPromises, mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { isNavigationFailure, NavigationFailureType, type Router } from 'vue-router'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'guard-return-false-cancels-navigation'

test('returning false keeps the user on /home', async () => {
  const folder = writeQuestionFiles({
    id,
    replacements: [
      { file: 'router.js', from: 'import { createRouter, createWebHistory }', to: 'import { createRouter, createMemoryHistory }' },
      { file: 'router.js', from: 'history: createWebHistory()', to: 'history: createMemoryHistory()' }
    ]
  })
  const { default: router } = await importGeneratedFile<{ default: Router }>(folder, 'router.js')
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  await router.push('/home')
  const wrapper = mount(App, { global: { plugins: [router] } })

  await wrapper.get('a[href="/admin"]').trigger('click')
  await flushPromises()

  expect(router.currentRoute.value.path).toBe('/home')
  expect(wrapper.get('h1').text()).toBe('Home')

  const failure = await router.push('/admin')
  expect(isNavigationFailure(failure, NavigationFailureType.aborted)).toBe(true)
  expect(rightOptionOf(id)).toBe('stays-on-home')
})
