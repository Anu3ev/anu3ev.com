import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watch-destructured-prop-with-getter'

test('a getter over the destructured prop is tracked, so document.title becomes Settings', async () => {
  document.title = 'Start'
  const folder = writeQuestionFiles({ id })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')

  const wrapper = mount(App)
  expect(document.title).toBe('Start')

  await wrapper.get('button').trigger('click')
  expect(document.title).toBe('Settings')
  expect(wrapper.get('h1').text()).toBe('Settings')
  expect(rightOptionOf(id)).toBe('title-updates')
})

test('passing the destructured prop without a getter fails to compile', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'no-getter',
    replacements: [{ file: 'PageTitle.vue', from: 'watch(() => title,', to: 'watch(title,' }]
  })

  const compileError = await importGeneratedFile(folder, 'PageTitle.vue').catch((error: unknown) => error)

  expect(compileError).toBeInstanceOf(Error)
  expect(String(compileError)).toContain('should not be passed directly to watch()')
})
