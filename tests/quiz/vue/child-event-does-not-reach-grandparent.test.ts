import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'child-event-does-not-reach-grandparent'

afterEach(() => {
  vi.restoreAllMocks()
})

test('the delete event stops at TaskItem, so TaskList still shows Deleted: 0 with no warning', async () => {
  const warn = vi.spyOn(console, 'warn')
  const folder = writeQuestionFiles({ id })
  const { default: TaskList } = await importGeneratedFile<{ default: object }>(folder, 'TaskList.vue')
  const { default: DeleteButton } = await importGeneratedFile<{ default: object }>(folder, 'DeleteButton.vue')

  const wrapper = mount(TaskList)
  await wrapper.get('button').trigger('click')

  expect(wrapper.findComponent(DeleteButton).emitted('delete')).toEqual([[]])
  expect(wrapper.get('p').text()).toBe(optionText({ id, optionId: rightOptionOf(id) }))
  expect(warn).not.toHaveBeenCalled()
})
