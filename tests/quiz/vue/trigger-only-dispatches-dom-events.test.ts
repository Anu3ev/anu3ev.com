import { expect, test } from 'vitest'
import { optionText, rightOptionOf, runQuestionSpecs, type SourceReplacement } from '../support/question-files'

const id = 'trigger-only-dispatches-dom-events'

/** The replacement that puts one option's code at the placeholder of `ResultsPage.spec.js`. */
function optionAtPlaceholder(optionId: string): SourceReplacement[] {
  return [{ file: 'ResultsPage.spec.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
}

test('emit() on the SearchBox wrapper fires the component event, so the test passes', () => {
  const { passed, output } = runQuestionSpecs({ id, variant: 'emit', replacements: optionAtPlaceholder('emit') })

  expect(passed, output).toBe(true)
  expect(rightOptionOf(id)).toBe('emit')
})

test('trigger() and setValue() do not fire the search event, so the paragraph stays empty', () => {
  const trigger = runQuestionSpecs({ id, variant: 'trigger-custom-event', replacements: optionAtPlaceholder('trigger-custom-event') })
  const setValue = runQuestionSpecs({ id, variant: 'set-value-on-component', replacements: optionAtPlaceholder('set-value-on-component') })

  expect(trigger.passed).toBe(false)
  expect(trigger.output).toContain('expected \'Results for:\' to be \'Results for: vue\'')
  expect(setValue.passed).toBe(false)
  expect(setValue.output).toContain('expected \'Results for:\' to be \'Results for: vue\'')
})
