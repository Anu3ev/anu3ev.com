import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, optionText, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'style-binding-object-blocks-css-injection'

/** A sanitized profile URL. */
const PROFILE_URL = 'https://example.com/ann'

/** What an attacker types: a color, then CSS that stretches the link over the whole page. */
const ATTACK_INPUT = 'red; position: fixed; top: 0; left: 0; width: 100%; height: 100%'

/** Writes `ProfileLink.vue` with one option's template at the placeholder; returns the generated folder. */
function writeWithOption(optionId: string) {
  return writeQuestionFiles({
    id,
    variant: optionId,
    replacements: [{ file: 'ProfileLink.vue', from: '<!-- ??? -->', to: optionText({ id, optionId }) }]
  })
}

/** Mounts one option's `ProfileLink` with the attack text in both user fields; returns the link's inline style. */
async function linkStyleUnderAttack(optionId: string) {
  const { default: ProfileLink } = await importGeneratedFile<{ default: object }>(writeWithOption(optionId), 'ProfileLink.vue')
  const wrapper = mount(ProfileLink, { props: { url: PROFILE_URL, userColor: ATTACK_INPUT, userStyles: `color: ${ATTACK_INPUT}` } })

  return wrapper.get('a').element.style
}

afterEach(() => {
  vi.restoreAllMocks()
})

test('the style object keeps the user text inside color, so the link can\'t be moved', async () => {
  const warn = vi.spyOn(console, 'warn')
  const { default: ProfileLink } = await importGeneratedFile<{ default: object }>(writeWithOption('style-object'), 'ProfileLink.vue')
  const colored = mount(ProfileLink, { props: { url: PROFILE_URL, userColor: 'red' } })

  expect((await linkStyleUnderAttack('style-object')).position).toBe('')
  expect(colored.get('a').element.style.color).toBe('red')
  expect(warn).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('style-object')
})

test('a user style string and a joined color string both let the attacker add position: fixed', async () => {
  expect((await linkStyleUnderAttack('user-style-string')).position).toBe('fixed')
  expect((await linkStyleUnderAttack('joined-style-string')).position).toBe('fixed')
})

test('a style tag in the template does not compile', async () => {
  await expect(importGeneratedFile(writeWithOption('style-tag'), 'ProfileLink.vue'))
    .rejects.toThrow('Tags with side effect (<script> and <style>) are ignored in client component templates.')
  expect(optionText({ id, optionId: 'style-tag' })).toContain('<style>')
})
