import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'template-globals-are-restricted'

afterEach(() => {
  vi.restoreAllMocks()
})

test('window is not a template global, so reading location on it fails the render', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: HostName } = await importGeneratedFile<{ default: object }>(folder, 'HostName.vue')

  expect(() => mount(HostName)).toThrow(/Cannot read properties of undefined \(reading 'location'\)/)
  expect(warn.mock.calls.flat().join(' ')).toContain('Property "window" was accessed during render but is not defined')
  expect(rightOptionOf(id)).toBe('render-error')
})
