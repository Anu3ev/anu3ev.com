import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'declared-native-event-is-not-on-root'

/** Mounts `FavoriteBar` from one variant of the question code and clicks the star once. */
async function clickStarOnce(folder: string) {
  const { default: FavoriteBar } = await importGeneratedFile<{ default: object }>(folder, 'FavoriteBar.vue')
  const wrapper = mount(FavoriteBar)
  await wrapper.get('button').trigger('click')
  return wrapper.get('p').text()
}

test('a declared click listener does not reach the button, so the count stays 0', async () => {
  const folder = writeQuestionFiles({ id })

  expect(await clickStarOnce(folder)).toBe('Favorites: 0')
  expect(rightOptionOf(id)).toBe('zero')
})

test('without the emits declaration the listener falls through to the button and the count is 1', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'no-emits',
    replacements: [{ file: 'IconButton.vue', from: 'defineEmits([\'click\'])', to: '' }]
  })

  expect(await clickStarOnce(folder)).toBe('Favorites: 1')
  expect(rightOptionOf(id)).not.toBe('one')
})
