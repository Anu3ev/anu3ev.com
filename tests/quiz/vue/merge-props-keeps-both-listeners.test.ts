import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles, type SourceReplacement } from '../support/question-files'

const id = 'merge-props-keeps-both-listeners'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts one variant of `SaveButton`, clicks it and returns the logged lines in order. */
async function logsAfterClick({ variant = 'as-shown', replacements = [] }: { variant?: string, replacements?: SourceReplacement[] } = {}) {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: SaveButton } = await importGeneratedFile<{ default: object }>(folder, 'SaveButton.js')

  await mount(SaveButton).get('button').trigger('click')

  return log.mock.calls.map(([line]) => line)
}

test('mergeProps() keeps both onClick listeners, and they run in order', async () => {
  const lines = await logsAfterClick()

  expect(lines).toEqual(['track click', 'save'])
  expect(rightOptionOf(id)).toBe('both-in-order')
})

test('object spread keeps only the last onClick', async () => {
  const lines = await logsAfterClick({
    variant: 'object-spread',
    replacements: [{ file: 'SaveButton.js', from: 'mergeProps(trackingProps, saveProps)', to: '{ ...trackingProps, ...saveProps }' }]
  })

  expect(lines).toEqual(['save'])
  expect(lines).not.toContain('track click')
})
