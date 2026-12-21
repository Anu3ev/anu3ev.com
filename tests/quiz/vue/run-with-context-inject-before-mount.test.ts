import { createApp, inject } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'run-with-context-inject-before-mount'

afterEach(() => {
  vi.restoreAllMocks()
})

test('inject() inside runWithContext() reads the app-level value before mount, with no warning', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')

  expect(log.mock.calls).toEqual([['/api/v2']])
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('base-url')
})

test('contrast: the same inject() outside runWithContext() warns and returns undefined', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  const app = createApp(App)

  app.provide('apiBaseUrl', '/api/v2')

  expect(inject('apiBaseUrl')).toBeUndefined()
  expect(warn.mock.calls[0]?.[0]).toContain('inject() can only be used inside setup() or functional components.')
})
