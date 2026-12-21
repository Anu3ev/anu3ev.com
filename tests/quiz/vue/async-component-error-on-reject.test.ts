import { join } from 'node:path'
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'async-component-error-on-reject'
/** Modules replaced with `vi.doMock`, undone after each test. */
const mockedPaths: string[] = []

afterEach(() => {
  vi.restoreAllMocks()
  mockedPaths.splice(0).forEach(path => vi.doUnmock(path))
})

/** Mounts `App.vue` from a generated folder; the loader starts on the first render. */
async function mountApp(folder: string) {
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  return mount(App)
}

test('a rejected loader shows the error component at once, with no timeout', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const apiPath = join(folder, 'api.js')
  vi.doMock(apiPath, () => ({ loadChart: () => Promise.reject(new Error('You are offline')) }))
  mockedPaths.push(apiPath)

  const wrapper = await mountApp(folder)
  await flushPromises()

  expect(wrapper.text()).toBe('Could not load the chart')
  expect(consoleError.mock.calls.flat().join(' ')).toContain('You are offline')
  expect(rightOptionOf(id)).toBe('error-component')
})

test('a loader that resolves shows the chart instead', async () => {
  const folder = writeQuestionFiles({ id, variant: 'network-up' })

  const wrapper = await mountApp(folder)

  await vi.waitFor(() => expect(wrapper.text()).toBe('Sales chart'))
  expect(wrapper.text()).not.toContain('Could not load')
})
