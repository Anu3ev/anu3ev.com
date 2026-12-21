import { expect, test } from 'vitest'
import { TYPE_CHECK_TIMEOUT, optionText, rightOptionOf, typeCheckFolder, writeQuestionFiles } from '../support/question-files'

const id = 'runtime-prop-type-with-prop-type'

/** Resolves to `true` only when the two types are exactly the same. */
const isExactSource = `export type IsExact<Actual, Expected> =
  (<Probe>() => Probe extends Actual ? 1 : 2) extends (<Probe>() => Probe extends Expected ? 1 : 2) ? true : false
`

/**
 * Type-checks `BookCard.vue` with one option's declaration at the placeholder, the `PropType` import
 * the question allows, and a check that `props.book` is exactly `Book | undefined`.
 */
function typeCheckOption(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [
      { file: 'BookCard.vue', from: '/* ??? */', to: optionText({ id, optionId }) },
      {
        file: 'BookCard.vue',
        from: 'import type { Book } from \'./book\'',
        to: 'import type { PropType } from \'vue\'\nimport type { Book } from \'./book\'\nimport type { IsExact } from \'./isExact\''
      },
      {
        file: 'BookCard.vue',
        from: '\n})\n',
        to: '\n})\n\nconst isBookOrUndefined: IsExact<typeof props.book, Book | undefined> = true\n'
      }
    ],
    extraFiles: { 'isExact.ts': isExactSource }
  })

  return typeCheckFolder(folder)
}

test('Object as PropType<Book> compiles and types props.book as Book | undefined', () => {
  const { output, status } = typeCheckOption('prop-type')

  expect(output).toBe('')
  expect(status).toBe(0)
  expect(rightOptionOf(id)).toBe('prop-type')
}, TYPE_CHECK_TIMEOUT)

test('plain Object gives the wrong type, and the cast and the type-as-value do not compile', () => {
  const plainObject = typeCheckOption('plain-object')
  const objectAsBook = typeCheckOption('object-as-book')
  const typeAsValue = typeCheckOption('type-as-value')

  expect(plainObject.output).toContain('Type \'true\' is not assignable to type \'false\'')
  expect(objectAsBook.output).toContain('Conversion of type \'ObjectConstructor\' to type \'Book\' may be a mistake')
  expect(typeAsValue.output).toContain('\'Book\' only refers to a type, but is being used as a value here.')
  expect([plainObject.status, objectAsBook.status, typeAsValue.status]).not.toContain(0)
}, TYPE_CHECK_TIMEOUT * 3)
