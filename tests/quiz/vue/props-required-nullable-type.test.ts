import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'props-required-nullable-type'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts `ProfilePage`, which passes `null`, with one option's `userId` declaration in `ProfileCard`. */
async function mountWithDeclaration(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'ProfileCard.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: ProfilePage } = await importGeneratedFile<{ default: Component }>(folder, 'ProfilePage.vue')

  return mount(ProfilePage)
}

test('[String, null] with required: true accepts null without a warning', async () => {
  const warn = vi.spyOn(console, 'warn')

  const wrapper = await mountWithDeclaration('null-in-type-array')

  expect(wrapper.text()).toBe('Guest')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('null-in-type-array')
})

test.each(['required-string', 'null-default', 'validator'])('option %s warns once that the type check failed for null', async (optionId) => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

  await mountWithDeclaration(optionId)

  expect(warn).toHaveBeenCalledTimes(1)
  expect(warn.mock.calls[0][0]).toContain('Invalid prop: type check failed for prop "userId"')
})
