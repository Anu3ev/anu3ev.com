import { expect, test } from 'vitest'
import { rightOptionOf, runQuestionSpecs } from '../support/question-files'

const id = 'async-setup-needs-suspense-in-test'

test('mounted without <Suspense>, the async component renders nothing, so the test fails', () => {
  const { passed, output } = runQuestionSpecs({ id })

  expect(passed, output).toBe(false)
  expect(output).toContain('expected \'\' to be \'Ann\'')
  expect(rightOptionOf(id)).toBe('no')
})

test('mounted inside <Suspense>, the same component shows Ann', () => {
  const { passed, output } = runQuestionSpecs({
    id,
    variant: 'inside-suspense',
    replacements: [
      { file: 'UserName.spec.js', from: 'import UserName from \'./UserName.vue\'', to: 'import { h, Suspense } from \'vue\'\nimport UserName from \'./UserName.vue\'' },
      { file: 'UserName.spec.js', from: 'mount(UserName)', to: 'mount({ render: () => h(Suspense, null, { default: () => h(UserName) }) })' }
    ]
  })

  expect(passed, output).toBe(true)
  expect(output).toContain('1 passed')
})
