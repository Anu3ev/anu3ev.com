import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'inject-cast-without-provider-throws'

afterEach(() => {
  vi.restoreAllMocks()
})

test('without a provider, inject() returns undefined and reading user.name throws a TypeError', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: UserWidget } = await importGeneratedFile<{ default: Component }>(folder, 'UserWidget.vue')

  expect(() => mount(UserWidget)).toThrow(TypeError)
  expect(() => mount(UserWidget)).toThrow('Cannot read properties of undefined')
  expect(warn.mock.calls.flat().join(' ')).toContain('injection "Symbol(user)" not found')
  expect(rightOptionOf(id)).toBe('type-error')
})

test('the cast hides the problem from vue-tsc, so the type check passes', () => {
  const folder = writeQuestionFiles({ id, variant: 'type-check' })

  expect(typeCheckFolder(folder)).toEqual({ output: '', status: 0 })
  expect(rightOptionOf(id)).not.toBe('compile-error')
})
