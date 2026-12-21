import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'prop-custom-class-type-uses-instanceof'

afterEach(() => {
  vi.restoreAllMocks()
})

/** Mounts one variant of the parent and returns the card text and every warning. */
async function mountAndCollectWarnings({ variant, replacements = [] }: { variant: string, replacements?: { file: string, from: string, to: string }[] }) {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  const cardText = mount(App).get('p').text()
  return { cardText, warnings: warn.mock.calls.flat().join(' ') }
}

test('a plain object fails the instanceof Person check and Vue warns', async () => {
  const { cardText, warnings } = await mountAndCollectWarnings({ variant: 'as-shown' })

  expect(cardText).toBe('Evan You')
  expect(warnings).toContain('Invalid prop: type check failed for prop "author". Expected Person')
  expect(rightOptionOf(id)).toBe('yes')
})

test('an instance of Person passes without a warning', async () => {
  const { cardText, warnings } = await mountAndCollectWarnings({
    variant: 'person-instance',
    replacements: [
      { file: 'App.vue', from: 'import AuthorCard from \'./AuthorCard.vue\'', to: 'import AuthorCard from \'./AuthorCard.vue\'\nimport { Person } from \'./person.js\'' },
      { file: 'App.vue', from: 'const author = { firstName: \'Evan\', lastName: \'You\' }', to: 'const author = new Person(\'Evan\', \'You\')' }
    ]
  })

  expect(cardText).toBe('Evan You')
  expect(warnings).not.toContain('Invalid prop')
})
