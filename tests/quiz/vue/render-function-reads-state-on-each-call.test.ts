import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'render-function-reads-state-on-each-call'

/** Mounts the button from one variant folder and clicks it three times. */
async function clickThreeTimes(folder: string) {
  const { default: ClickButton } = await importGeneratedFile<{ default: Component }>(folder, 'ClickButton.js')
  const wrapper = mount(ClickButton)
  for (let click = 0; click < 3; click++) await wrapper.get('button').trigger('click')

  return wrapper.get('button').text()
}

test('a label built once in setup stays "Clicked 0"', async () => {
  const folder = writeQuestionFiles({ id })

  expect(await clickThreeTimes(folder)).toBe('Clicked 0')
  expect(rightOptionOf(id)).toBe('clicked-0')
})

test('a label built inside the render function shows "Clicked 3"', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'label-in-render',
    replacements: [{ file: 'ClickButton.js', from: '}, label)', to: '}, `Clicked ${clicks.value}`)' }]
  })

  expect(await clickThreeTimes(folder)).toBe('Clicked 3')
  expect(rightOptionOf(id)).not.toBe('clicked-3')
})
