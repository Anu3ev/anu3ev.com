import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'shallow-ref-ignores-nested-change'

/** Mounts `ProfileName.vue` from one variant folder, clicks Rename and returns the shown name. */
async function nameAfterRename(folder: string) {
  const { default: ProfileName } = await importGeneratedFile<{ default: Component }>(folder, 'ProfileName.vue')
  const wrapper = mount(ProfileName)

  await wrapper.get('button').trigger('click')

  return wrapper.get('p').text()
}

test('a change inside shallowRef.value does not render, so the page still shows Ann', async () => {
  const folder = writeQuestionFiles({ id })

  expect(await nameAfterRename(folder)).toBe('Ann')
  expect(rightOptionOf(id)).toBe('no')
})

test('triggerRef after the change renders Bob', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'trigger-ref',
    replacements: [
      { file: 'ProfileName.vue', from: 'import { shallowRef } from \'vue\'', to: 'import { shallowRef, triggerRef } from \'vue\'' },
      { file: 'ProfileName.vue', from: 'profile.value.name = \'Bob\'', to: 'profile.value.name = \'Bob\'\n  triggerRef(profile)' }
    ]
  })

  expect(await nameAfterRename(folder)).toBe('Bob')
  expect(rightOptionOf(id)).not.toBe('yes')
})
