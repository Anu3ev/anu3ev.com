import { expect, test } from 'vitest'
import { optionText, rightOptionOf, runQuestionSpecs, type SourceReplacement } from '../support/question-files'

const id = 'v-show-element-stays-in-dom'

/** The replacement that puts one option's code at the placeholder of `Nav.spec.js`. */
function optionAtPlaceholder(optionId: string): SourceReplacement[] {
  return [{ file: 'Nav.spec.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
}

test('isVisible() is false for the element hidden with v-show, so that option passes', () => {
  const { passed, output } = runQuestionSpecs({ id, variant: 'is-visible', replacements: optionAtPlaceholder('is-visible') })

  expect(passed, output).toBe(true)
  expect(rightOptionOf(id)).toBe('is-visible')
})

test('exists() and the HTML check both find the hidden element, so they fail', () => {
  const exists = runQuestionSpecs({ id, variant: 'exists', replacements: optionAtPlaceholder('exists') })
  const htmlIncludes = runQuestionSpecs({ id, variant: 'html-includes', replacements: optionAtPlaceholder('html-includes') })

  expect(exists.passed).toBe(false)
  expect(exists.output).toContain('expected true to be false')
  expect(htmlIncludes.passed).toBe(false)
  expect(htmlIncludes.output).toContain('expected true to be false')
})
