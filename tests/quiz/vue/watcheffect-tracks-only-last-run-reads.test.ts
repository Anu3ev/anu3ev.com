import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'watcheffect-tracks-only-last-run-reads'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test('the effect runs at the start and after Hide, but not after Rename', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const recordEffectRun = vi.fn()
  vi.stubGlobal('recordEffectRun', recordEffectRun)
  const folder = writeQuestionFiles({
    id,
    variant: 'counted',
    replacements: [{ file: 'NameEffect.vue', from: 'watchEffect(() => {', to: 'watchEffect(() => {\n  recordEffectRun()' }]
  })
  const { default: NameEffect } = await importGeneratedFile<{ default: Component }>(folder, 'NameEffect.vue')

  const wrapper = mount(NameEffect)
  const [hide, rename] = wrapper.findAll('button')
  await hide.trigger('click')
  await rename.trigger('click')

  expect(recordEffectRun).toHaveBeenCalledTimes(2)
  expect(log.mock.calls).toEqual([['Ann']])
  expect(rightOptionOf(id)).toBe('two-times')
})
