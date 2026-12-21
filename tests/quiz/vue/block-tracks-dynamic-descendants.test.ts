import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'block-tracks-dynamic-descendants'

test('the root block tracks only the :id node and the nested interpolation node', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: UserSection } = await importGeneratedFile<{ default: Component }>(folder, 'UserSection.vue')

  const wrapper = mount(UserSection)
  // The internal vnode tree is the only place where the flattened array is visible.
  const dynamicChildren = wrapper.vm.$.subTree.dynamicChildren ?? []

  expect(dynamicChildren).toHaveLength(2)
  expect(dynamicChildren.map(vnode => (vnode.el as Element).outerHTML)).toEqual([
    '<div id="user-section"></div>',
    '<div>Ann</div>'
  ])
  expect(rightOptionOf(id)).toBe('two')
})
