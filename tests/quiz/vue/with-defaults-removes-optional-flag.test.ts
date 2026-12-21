import { expect, test } from 'vitest'
import { optionText, rightOptionOf, TYPE_CHECK_TIMEOUT, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'with-defaults-removes-optional-flag'

/** Type-checks `props.msg` against one option's type inside the component; an exact match prints nothing. */
function checkTypeOption(optionId: string) {
  const typeCheck = `labels: () => ['one', 'two']
})

type IsExact<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
const isExact: IsExact<typeof props.msg, ${optionText({ id, optionId })}> = true
console.log(isExact)`
  return typeCheckFolder(writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'HelloMessage.vue', from: 'labels: () => [\'one\', \'two\']\n})', to: typeCheck }]
  }))
}

test('withDefaults() makes props.msg a plain string', () => {
  const { output, status } = checkTypeOption('string')

  expect(output).toBe('')
  expect(status).toBe(0)
  expect(rightOptionOf(id)).toBe('string')
}, TYPE_CHECK_TIMEOUT)

test('props.msg is neither string | undefined nor the literal "hello"', () => {
  const withUndefined = checkTypeOption('string-or-undefined')
  const literal = checkTypeOption('literal-hello')

  expect(withUndefined.status).not.toBe(0)
  expect(withUndefined.output).toContain('HelloMessage.vue')
  expect(literal.status).not.toBe(0)
  expect(literal.output).toContain('HelloMessage.vue')
}, TYPE_CHECK_TIMEOUT * 2)
