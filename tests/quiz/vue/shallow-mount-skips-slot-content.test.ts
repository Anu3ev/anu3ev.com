import { expect, test } from 'vitest'
import { rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'shallow-mount-skips-slot-content'

test('shallowMount() stubs CardBox, so the slot content is not rendered and the test fails', () => {
  const { passed, output } = runQuestionSpecs({ id })

  expect(passed, output).toBe(false)
  expect(output).toContain('expected \'\' to contain \'Ann Smith\'')
  expect(rightOptionOf(id)).toBe('no')
})

test('mount() renders the slot content, so the same assertion passes', () => {
  const { passed, output } = runQuestionSpecs({
    id,
    variant: 'full-mount',
    replacements: [
      { file: 'ProfilePage.spec.js', from: 'import { shallowMount }', to: 'import { mount }' },
      { file: 'ProfilePage.spec.js', from: 'shallowMount(ProfilePage)', to: 'mount(ProfilePage)' }
    ]
  })

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
})
