import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { mount } from '@vue/test-utils'
import { compileTemplate, parse } from 'vue/compiler-sfc'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'class-binding-patch-flag'

/** The `CLASS` member of Vue's `PatchFlags` enum. */
const CLASS_PATCH_FLAG = 2

afterEach(() => {
  vi.restoreAllMocks()
})

test('the compiler marks the div with only the CLASS patch flag', () => {
  const folder = writeQuestionFiles({ id })
  const { descriptor } = parse(readFileSync(join(folder, 'StatusBadge.vue'), 'utf8'))
  const { code } = compileTemplate({ source: descriptor.template?.content ?? '', filename: 'StatusBadge.vue', id })

  expect(code).toContain('2 /* CLASS */')
  expect(code).not.toContain('/* TEXT */')
  expect(code).not.toContain('/* PROPS */')
})

test('the runtime keeps the same div and changes only its class', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: StatusBadge } = await importGeneratedFile<{ default: object }>(folder, 'StatusBadge.vue')
  const wrapper = mount(StatusBadge, { props: { isActive: false } })
  const statusElement = wrapper.get('div').element

  expect(wrapper.vm.$.subTree.patchFlag).toBe(CLASS_PATCH_FLAG)

  await wrapper.setProps({ isActive: true })

  expect(wrapper.get('div').element).toBe(statusElement)
  expect(wrapper.html()).toBe('<div class="active">Status</div>')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('updates-class-only')
})
