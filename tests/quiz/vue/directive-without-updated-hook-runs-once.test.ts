import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'directive-without-updated-hook-runs-once'

/** Mounts SaveButton, clicks Mark as saved and returns the text of the button with `v-label`. */
async function labelAfterClick(folder: string) {
  const { default: SaveButton } = await importGeneratedFile<{ default: object }>(folder, 'SaveButton.vue')
  const wrapper = mount(SaveButton)
  const labelledButton = wrapper.get('button:nth-of-type(1)')
  const markButton = wrapper.get('button:nth-of-type(2)')
  const labelBeforeClick = labelledButton.text()

  await markButton.trigger('click')

  return { labelBeforeClick, labelAfterClick: labelledButton.text() }
}

test('a directive with only mounted keeps the first label', async () => {
  const labels = await labelAfterClick(writeQuestionFiles({ id }))

  expect(labels.labelBeforeClick).toBe('Save')
  expect(labels.labelAfterClick).toBe('Save')
  expect(rightOptionOf(id)).toBe('no')
})

test('the function shorthand also runs on updated and shows Saved', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'function-shorthand',
    replacements: [{
      file: 'SaveButton.vue',
      from: 'const vLabel = {\n  mounted(el, binding) {\n    el.textContent = binding.value\n  }\n}',
      to: 'const vLabel = (el, binding) => {\n  el.textContent = binding.value\n}'
    }]
  })

  const labels = await labelAfterClick(folder)

  expect(labels.labelBeforeClick).toBe('Save')
  expect(labels.labelAfterClick).toBe('Saved')
})
