import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'with-directives-tuple-order'

/** Mounts `PinnedBanner` with one option at the placeholder and returns the inline style the directive set. */
async function bannerStyleWith(optionId: string) {
  const folder = writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'PinnedBanner.js', from: '/* ??? */', to: optionText({ id, optionId }) }]
  })
  const { default: PinnedBanner } = await importGeneratedFile<{ default: object }>(folder, 'PinnedBanner.js')

  return (mount(PinnedBanner).element as HTMLElement).style
}

test('[directive, value, argument, modifiers] pins the banner 200px from the top with a transition', async () => {
  const style = await bannerStyleWith('value-then-argument')

  expect(style.top).toBe('200px')
  expect(style.transitionDuration).toBe('0.3s')
  expect(rightOptionOf(id)).toBe('value-then-argument')
})

test('swapping value and argument makes the directive write style[200], which throws', async () => {
  await expect(bannerStyleWith('argument-then-value')).rejects.toThrow('\'200\'')
})

test('modifiers as an array keep the offset but lose the animation', async () => {
  const style = await bannerStyleWith('modifiers-as-array')

  expect(style.top).toBe('200px')
  expect(style.transitionDuration).toBe('')
})
