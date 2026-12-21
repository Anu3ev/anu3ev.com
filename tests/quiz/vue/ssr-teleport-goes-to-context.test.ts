import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'ssr-teleport-goes-to-context'

interface RenderedPage {
  html: string
  ctx: { teleports?: Record<string, string> }
}

test('the modal markup is in ctx.teleports, not in the rendered string', async () => {
  const folder = writeQuestionFiles({ id })
  const { renderPage } = await importGeneratedFile<{ renderPage: () => Promise<RenderedPage> }>(folder, 'server.js')

  const { html, ctx } = await renderPage()

  expect(html).toContain('<h1>Shop</h1>')
  expect(html).not.toContain('Your cart is empty')
  expect(ctx.teleports?.['#modals']).toContain('<div class="modal">Your cart is empty</div>')
  expect(rightOptionOf(id)).toBe('in-context')
})
