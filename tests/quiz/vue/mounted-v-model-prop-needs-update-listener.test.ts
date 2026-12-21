import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'mounted-v-model-prop-needs-update-listener'

/** Loads `NameInput.vue` exactly as the question shows it. */
async function loadNameInput() {
  const folder = writeQuestionFiles({ id })
  const { default: NameInput } = await importGeneratedFile<{ default: object }>(folder, 'NameInput.vue')
  return NameInput
}

test('without a listener each setValue emits once and the prop stays Guest', async () => {
  const wrapper = mount(await loadNameInput(), { props: { modelValue: 'Guest' } })

  await wrapper.get('input').setValue('A')
  await wrapper.get('input').setValue('An')

  expect(wrapper.emitted('update:modelValue')).toEqual([['A'], ['An']])
  expect(wrapper.props('modelValue')).toBe('Guest')
  expect(rightOptionOf(id)).toBe('both-emits-prop-stays')
})

test('an onUpdate:modelValue listener with setProps makes the prop follow the input', async () => {
  const wrapper = mount(await loadNameInput(), {
    props: {
      'modelValue': 'Guest',
      'onUpdate:modelValue': (value: unknown) => wrapper.setProps({ modelValue: value })
    }
  })

  await wrapper.get('input').setValue('An')

  expect(wrapper.props('modelValue')).toBe('An')
  expect(wrapper.emitted('update:modelValue')).toEqual([['An']])
})
