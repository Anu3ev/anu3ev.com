import { mount } from '@vue/test-utils'
import { nextTick, type Component, type Ref } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'composable-watcher-stops-on-unmount'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the watcher logs while NoteEditor is mounted and stops after unmount, with no warning', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: NoteEditor } = await importGeneratedFile<{ default: Component }>(folder, 'NoteEditor.vue')
  const { draftText } = await importGeneratedFile<{ draftText: Ref<string> }>(folder, 'draftText.js')

  const wrapper = mount(NoteEditor)
  draftText.value = 'Hello'
  await nextTick()
  wrapper.unmount()
  draftText.value = 'Hello world'
  await nextTick()

  expect(log.mock.calls).toEqual([['saved', 'Hello']])
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('first-change-only')
})
