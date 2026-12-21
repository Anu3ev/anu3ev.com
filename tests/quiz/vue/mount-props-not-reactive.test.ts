import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, runQuestionSpecs, writeQuestionFiles } from '../support/question-files'

const id = 'mount-props-not-reactive'

/** Runs the question's `TagList.test.js` with one option's value at the placeholder. */
function runWithOption(optionId: string) {
  return runQuestionSpecs({
    id,
    variant: optionId,
    replacements: [{ file: 'TagList.test.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
}

test('a push into a plain props array is not seen, so the list keeps one item', () => {
  const one = runWithOption('one')
  const two = runWithOption('two')
  const zero = runWithOption('zero')

  expect(one.passed, one.output).toBe(true)
  expect(two.passed).toBe(false)
  expect(two.output).toContain('expected 1 to be 2')
  expect(zero.passed).toBe(false)
  expect(rightOptionOf(id)).toBe('one')
})

test('mount does not freeze the props array, so push does not throw', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: TagList } = await importGeneratedFile<{ default: object }>(folder, 'TagList.vue')
  const tags = ['vue']

  mount(TagList, { props: { tags } })

  expect(Object.isFrozen(tags)).toBe(false)
  expect(() => tags.push('pinia')).not.toThrow()
})
