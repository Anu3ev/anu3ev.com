import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'to-value-calls-getter-argument'

/** Mounts the page with one option's function in place of the placeholder and returns the paragraph text. */
async function greetingWith(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'useGreeting.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  return mount(App).get('p').text()
}

test('toValue() calls the getter, so the page greets Ann', async () => {
  expect(await greetingWith('to-value')).toBe('Hello, Ann!')
  expect(rightOptionOf(id)).toBe('to-value')
})

test('unref() returns the getter itself and toRef() returns a ref object', async () => {
  const unrefGreeting = await greetingWith('unref')
  const toRefGreeting = await greetingWith('to-ref')

  expect(unrefGreeting).not.toBe('Hello, Ann!')
  expect(unrefGreeting).toContain('=>')
  expect(toRefGreeting).toBe('Hello, [object Object]!')
})
