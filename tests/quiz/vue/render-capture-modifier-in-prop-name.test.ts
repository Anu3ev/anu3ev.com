import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'render-capture-modifier-in-prop-name'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Clicks Save in `Menu.js` built with one option and returns the logged messages in order. */
async function logsAfterClickWith(optionId: string) {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'Menu.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: Menu } = await importGeneratedFile<{ default: Component }>(folder, 'Menu.js')

  await mount(Menu).get('button').trigger('click')

  return log.mock.calls.flat()
}

test('onClickCapture closes the menu before the button handles the click', async () => {
  expect(await logsAfterClickWith('on-click-capture')).toEqual(['menu closed', 'saved'])
  expect(rightOptionOf(id)).toBe('on-click-capture')
})

test('withModifiers ignores capture, so the menu closes after the button', async () => {
  expect(await logsAfterClickWith('with-modifiers-capture')).toEqual(['saved', 'menu closed'])
  expect(rightOptionOf(id)).not.toBe('with-modifiers-capture')
})

test('onCaptureClick listens to an event that never fires', async () => {
  expect(await logsAfterClickWith('on-capture-click')).toEqual(['saved'])
  expect(rightOptionOf(id)).not.toBe('on-capture-click')
})
