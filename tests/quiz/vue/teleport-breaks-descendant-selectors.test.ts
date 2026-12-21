import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Component } from 'vue'
import { compileStyle, parse } from 'vue/compiler-sfc'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'teleport-breaks-descendant-selectors'

/**
 * Compiles the scoped `<style>` of the generated Dialog.vue with the scope id the rendered elements carry,
 * and returns each rewritten selector, for example `.modal .title[data-v-1234]`.
 * Vitest does not inject SFC styles, so the test matches selectors against the DOM instead of reading computed styles.
 */
function scopedSelectors({ folder, scopeAttribute }: { folder: string, scopeAttribute: string }) {
  const filename = join(folder, 'Dialog.vue')
  const { descriptor } = parse(readFileSync(filename, 'utf8'), { filename })
  const { code, errors } = compileStyle({ source: descriptor.styles[0].content, filename, id: scopeAttribute, scoped: true })
  if (errors.length) throw new Error(`Scoped style did not compile: ${errors.join(', ')}`)

  return code.split('}').map(rule => rule.split('{')[0].trim()).filter(Boolean)
}

test('only the rule whose ancestor moved with the title still matches it', async () => {
  const folder = writeQuestionFiles({ id })
  const { default: Dialog } = await importGeneratedFile<{ default: Component }>(folder, 'Dialog.vue')

  const wrapper = mount(Dialog, { attachTo: document.body })
  const title = document.body.querySelector('h2.title')
  if (!title) throw new Error('The teleported title is not in the document')
  const scopeAttribute = title.getAttributeNames().find(name => name.startsWith('data-v-'))
  if (!scopeAttribute) throw new Error('The title has no scope attribute')

  const [modalRule, triggerRule] = scopedSelectors({ folder, scopeAttribute })

  expect(modalRule).toContain('.modal .title[data-v-')
  expect(title.matches(modalRule)).toBe(true)
  expect(triggerRule).toContain('.dialog-trigger .title[data-v-')
  expect(title.matches(triggerRule)).toBe(false)
  expect(rightOptionOf(id)).toBe('only-modal-rule')
  wrapper.unmount()
})
