import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'define-model-has-no-emit-validator'

/** The same picker with the prop and the event declared by hand, so the event can have a validator. */
const pickerWithEmitValidator = `<script setup>
defineProps({ modelValue: { type: Number, required: true } })

const emit = defineEmits({
  'update:modelValue': (value) => value >= 1 && value <= 5
})
</script>

<template>
  <button
    v-for="value in [0, 1, 2, 3, 4, 5, 6]"
    :key="value"
    type="button"
    @click="emit('update:modelValue', value)"
  >
    {{ value }}
  </button>
</template>
`

afterEach(() => {
  vi.restoreAllMocks()
})

test('a validator in defineModel() checks only the incoming prop, never the emitted event', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'model-validator',
    replacements: [{
      file: 'RatingPicker.vue',
      from: '{ type: Number, required: true }',
      to: '{ type: Number, required: true, validator: (value) => value >= 1 && value <= 5 }'
    }]
  })
  const { default: App } = await importGeneratedFile<{ default: Component }>(folder, 'App.vue')
  const wrapper = mount(App)

  await wrapper.get('button:last-of-type').trigger('click')

  const warnings = warn.mock.calls.flat().join(' ')
  expect(wrapper.findComponent({ name: 'RatingPicker' }).emitted('update:modelValue')).toEqual([[6]])
  expect(warnings).not.toContain('Invalid event arguments')
  expect(warnings).toContain('Invalid prop: custom validator check failed for prop "modelValue"')
  expect(rightOptionOf(id)).toBe('no')
})

test('defineEmits with a validator gives the Invalid event arguments warning', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id, variant: 'emit-validator', extraFiles: { 'RatingPickerWithEmits.vue': pickerWithEmitValidator } })
  const { default: RatingPicker } = await importGeneratedFile<{ default: Component }>(folder, 'RatingPickerWithEmits.vue')
  const wrapper = mount(RatingPicker, { props: { modelValue: 3 } })

  await wrapper.get('button:last-of-type').trigger('click')

  expect(warn.mock.calls.flat().join(' ')).toContain('Invalid event arguments: event validation failed for event "update:modelValue".')
  expect(wrapper.emitted('update:modelValue')).toEqual([[6]])
})
