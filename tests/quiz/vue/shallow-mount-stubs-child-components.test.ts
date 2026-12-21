import { expect, test } from 'vitest'
import { optionText, rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'shallow-mount-stubs-child-components'

/** Runs the question's `ProfileHeader.test.js` with one option's string at the placeholder. */
function runWithOption(optionId: string) {
  return runQuestionSpecs({
    id,
    variant: optionId,
    replacements: [{ file: 'ProfileHeader.test.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
}

test('shallowMount keeps the header markup and renders the child as user-avatar-stub with its prop', () => {
  const { passed, output } = runWithOption('child-stubbed')

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
  expect(rightOptionOf(id)).toBe('child-stubbed')
})

test.each(['full-markup', 'child-removed', 'root-stubbed'])('the test fails with the HTML of option %s', (optionId) => {
  const { passed, output } = runWithOption(optionId)

  expect(passed).toBe(false)
  expect(output).toContain('user-avatar-stub')
})
