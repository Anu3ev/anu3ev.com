import { expect, test } from 'vitest'
import { optionText, rightOptionOf, TYPE_CHECK_TIMEOUT, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'typescript-native-event-handler-target'

/** Writes `NameField.vue` with one option's `handleChange` and type-checks it with strict vue-tsc. */
function typeCheckHandler(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'NameField.vue', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })

  return typeCheckFolder(folder)
}

test('an Event parameter with the target asserted to HTMLInputElement passes the type check', () => {
  const { output, status } = typeCheckHandler('event-with-assertion')

  expect(output).toBe('')
  expect(status).toBe(0)
  expect(rightOptionOf(id)).toBe('event-with-assertion')
}, TYPE_CHECK_TIMEOUT)

test.each([
  ['untyped', 'Parameter \'event\' implicitly has an \'any\' type'],
  ['event-without-assertion', '\'event.target\' is possibly \'null\'']
])('option %s fails with: %s', (optionId, expectedError) => {
  const { output, status } = typeCheckHandler(optionId)

  expect(status).not.toBe(0)
  expect(output).toContain(expectedError)
}, TYPE_CHECK_TIMEOUT)

test('an InputEvent parameter fails twice: its target may be null, and @change passes an Event', () => {
  const { output, status } = typeCheckHandler('input-event')

  expect(status).not.toBe(0)
  expect(output).toContain('\'event.target\' is possibly \'null\'')
  expect(output).toContain('Type \'(event: InputEvent) => void\' is not assignable to type \'(payload: Event) => void\'')
}, TYPE_CHECK_TIMEOUT)
