import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'composable-result-object-ref-not-unwrapped'

/** Mounts the badge, optionally with another setup line, and returns the paragraph text. */
async function renderBadge({ variant, replacements = [] }: { variant: string, replacements?: { file: string, from: string, to: string }[] }) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: CounterBadge } = await importGeneratedFile<{ default: Component }>(folder, 'CounterBadge.vue')

  return mount(CounterBadge).get('p').text()
}

test('a ref inside the returned object is not unwrapped, so + joins it as text', async () => {
  expect(await renderBadge({ variant: 'as-shown' })).toBe('Next: [object Object]1')
  expect(rightOptionOf(id)).toBe('object-text')
})

test('the fixes from the explanation, destructuring or reactive(), show Next: 2', async () => {
  const destructured = await renderBadge({
    variant: 'destructured',
    replacements: [
      { file: 'CounterBadge.vue', from: 'const counter = useCounter()', to: 'const { count } = useCounter()' },
      { file: 'CounterBadge.vue', from: 'counter.count + 1', to: 'count + 1' }
    ]
  })
  const wrapped = await renderBadge({
    variant: 'reactive',
    replacements: [
      { file: 'CounterBadge.vue', from: 'import { useCounter } from \'./useCounter.js\'', to: 'import { reactive } from \'vue\'\nimport { useCounter } from \'./useCounter.js\'' },
      { file: 'CounterBadge.vue', from: 'const counter = useCounter()', to: 'const counter = reactive(useCounter())' }
    ]
  })

  expect(destructured).toBe('Next: 2')
  expect(wrapped).toBe('Next: 2')
})
