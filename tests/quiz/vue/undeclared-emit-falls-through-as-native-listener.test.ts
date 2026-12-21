import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'undeclared-emit-falls-through-as-native-listener'

afterEach(() => {
  vi.restoreAllMocks()
})

test('an undeclared click listener runs as a native listener and through $emit: twice', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  await wrapper.get('button').trigger('click')

  expect(log.mock.calls).toEqual([['closed'], ['closed']])
  expect(rightOptionOf(id)).toBe('twice')
})

test('declaring the event, as the explanation says, makes it run once', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'declared',
    replacements: [{ file: 'CloseButton.vue', from: '<template>', to: '<script setup>\ndefineEmits([\'click\'])\n</script>\n\n<template>' }]
  })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  await wrapper.get('button').trigger('click')

  expect(log.mock.calls).toEqual([['closed']])
  expect(log).toHaveBeenCalledTimes(1)
})
