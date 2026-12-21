import { flushPromises, mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import type { Router } from 'vue-router'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles, type SourceReplacement } from '../support/question-files'

const id = 'guard-redirect-drops-original-target'

/** The question's router uses web history; the test swaps in memory history so each run starts clean. */
const useMemoryHistory: SourceReplacement[] = [
  { file: 'router.js', from: 'import { createRouter, createWebHistory }', to: 'import { createRouter, createMemoryHistory }' },
  { file: 'router.js', from: 'history: createWebHistory()', to: 'history: createMemoryHistory()' }
]

/** Opens `/settings` logged out, clicks Log in on the page the guard sent the user to, and returns where they land. */
async function openSettingsThenLogIn(folder: string) {
  const { default: router } = await importGeneratedFile<{ default: Router }>(folder, 'router.js')
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  await router.push('/settings')
  const wrapper = mount(App, { global: { plugins: [router] } })
  const pathAfterGuard = router.currentRoute.value.path

  await wrapper.get('button').trigger('click')
  await flushPromises()

  return { pathAfterGuard, finalPath: router.currentRoute.value.path, heading: wrapper.find('h1').text() }
}

test('the guard redirect forgets /settings, so Log in goes to the home page', async () => {
  const folder = writeQuestionFiles({ id, replacements: useMemoryHistory })

  const result = await openSettingsThenLogIn(folder)

  expect(result.pathAfterGuard).toBe('/login')
  expect(result.finalPath).toBe('/')
  expect(result.heading).toBe('Home')
  expect(rightOptionOf(id)).toBe('no')
})

test('passing the target as query.redirect brings the user back to /settings', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'redirect-query',
    replacements: [
      ...useMemoryHistory,
      { file: 'router.js', from: 'return \'/login\'', to: 'return { path: \'/login\', query: { redirect: to.fullPath } }' }
    ]
  })

  const result = await openSettingsThenLogIn(folder)

  expect(result.pathAfterGuard).toBe('/login')
  expect(result.finalPath).toBe('/settings')
  expect(result.heading).toBe('Settings')
})
