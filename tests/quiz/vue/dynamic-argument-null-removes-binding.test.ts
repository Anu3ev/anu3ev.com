import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles, type SourceReplacement } from '../support/question-files'

const id = 'dynamic-argument-null-removes-binding'

/** Mounts the link, optionally with another attribute name, and returns its HTML. */
async function renderedLink({ variant, replacements = [] }: { variant: string, replacements?: SourceReplacement[] }) {
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: DocsLink } = await importGeneratedFile<{ default: object }>(folder, 'DocsLink.vue')
  return mount(DocsLink).html()
}

test('null removes the binding, while a string name binds the attribute', async () => {
  const hrefName = { file: 'DocsLink.vue', from: 'ref(null)', to: 'ref(\'href\')' }

  expect(await renderedLink({ variant: 'as-shown' })).toBe('<a>Docs</a>')
  expect(await renderedLink({ variant: 'href', replacements: [hrefName] })).toBe('<a href="/docs">Docs</a>')
  expect(rightOptionOf(id)).toBe('no-attribute')
})
