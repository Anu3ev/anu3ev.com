import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Component } from 'vue'
import { compileScript, parse } from 'vue/compiler-sfc'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'define-props-type-and-object-together'

/** Compiles the `<script setup>` of `SizeButton.vue` from one variant folder. */
function compileSizeButton(folder: string) {
  const { descriptor } = parse(readFileSync(join(folder, 'SizeButton.vue'), 'utf8'), { filename: 'SizeButton.vue' })

  return () => compileScript(descriptor, { id })
}

test('defineProps with a type argument and an object does not compile', () => {
  const folder = writeQuestionFiles({ id })

  expect(compileSizeButton(folder)).toThrow('defineProps() cannot accept both type and non-type arguments at the same time')
  expect(rightOptionOf(id)).toBe('no')
})

test('withDefaults compiles and gives the default size', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'with-defaults',
    replacements: [{
      file: 'SizeButton.vue',
      from: 'const props = defineProps<Props>({ size: { default: \'sm\' } })',
      to: 'const props = withDefaults(defineProps<Props>(), { size: \'sm\' })'
    }]
  })
  const { default: SizeButton } = await importGeneratedFile<{ default: Component }>(folder, 'SizeButton.vue')

  expect(compileSizeButton(folder)).not.toThrow()
  expect(mount(SizeButton).get('button').classes()).toContain('button--sm')
})
