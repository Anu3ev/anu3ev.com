import { expect, test } from 'vitest'
import { optionText, rightOptionOf, TYPE_CHECK_TIMEOUT, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'runtime-optional-prop-type-includes-undefined'

/** Resolves to true only when the two types are exactly the same. */
const isExactSource = `export type IsExact<Actual, Expected> =
  (<Probe>() => Probe extends Actual ? 1 : 2) extends (<Probe>() => Probe extends Expected ? 1 : 2)
    ? true
    : false
`

/** Adds a check to `ArticleHeader.vue` that `props.subtitle` is exactly one option's type, then type-checks the folder. */
function typeCheckSubtitleAs(optionId: string) {
  const subtitleCheck = `
import type { IsExact } from './isExact'

const subtitleHasOptionType: IsExact<typeof props.subtitle, ${optionText({ id, optionId })}> = true
`
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'ArticleHeader.vue', from: '})\n</script>', to: `})\n${subtitleCheck}</script>` }],
    extraFiles: { 'isExact.ts': isExactSource }
  })

  return typeCheckFolder(folder)
}

test('props.subtitle is exactly string | undefined', () => {
  const { output, status } = typeCheckSubtitleAs('string-or-undefined')

  expect(output).toBe('')
  expect(status).toBe(0)
  expect(rightOptionOf(id)).toBe('string-or-undefined')
}, TYPE_CHECK_TIMEOUT)

test.each(['string', 'string-constructor', 'string-or-null'])('props.subtitle is not the type of option %s', (optionId) => {
  const { output, status } = typeCheckSubtitleAs(optionId)

  expect(status).not.toBe(0)
  expect(output).toContain('Type \'true\' is not assignable to type \'false\'')
}, TYPE_CHECK_TIMEOUT)
