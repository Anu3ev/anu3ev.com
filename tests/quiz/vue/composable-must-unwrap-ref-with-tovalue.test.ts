import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'composable-must-unwrap-ref-with-tovalue'

test('the composable multiplies the ref object, so the paragraph shows NaN', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: DoubleCount } = await importGeneratedFile<{ default: Component }>(folder, 'DoubleCount.vue')

  const wrapper = mount(DoubleCount)
  await wrapper.get('button').trigger('click')

  expect(wrapper.get('p').text()).toBe('NaN')
  expect(rightOptionOf(id)).toBe('nan')
})

test('with toValue inside computed the paragraph shows 10', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'to-value',
    replacements: [
      { file: 'useDouble.js', from: 'import { computed } from \'vue\'', to: 'import { computed, toValue } from \'vue\'' },
      { file: 'useDouble.js', from: 'source * 2', to: 'toValue(source) * 2' }
    ]
  })
  const { default: DoubleCount } = await importGeneratedFile<{ default: Component }>(folder, 'DoubleCount.vue')

  const wrapper = mount(DoubleCount)
  expect(wrapper.get('p').text()).toBe('2')

  await wrapper.get('button').trigger('click')
  expect(wrapper.get('p').text()).toBe('10')
})

test('passing count.value gives a constant 2', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'value-passed',
    replacements: [
      { file: 'useDouble.js', from: 'import { computed } from \'vue\'', to: 'import { computed, toValue } from \'vue\'' },
      { file: 'useDouble.js', from: 'source * 2', to: 'toValue(source) * 2' },
      { file: 'DoubleCount.vue', from: 'useDouble(count)', to: 'useDouble(count.value)' }
    ]
  })
  const { default: DoubleCount } = await importGeneratedFile<{ default: Component }>(folder, 'DoubleCount.vue')

  const wrapper = mount(DoubleCount)
  expect(wrapper.get('p').text()).toBe('2')

  await wrapper.get('button').trigger('click')
  expect(wrapper.get('p').text()).toBe('2')
})
