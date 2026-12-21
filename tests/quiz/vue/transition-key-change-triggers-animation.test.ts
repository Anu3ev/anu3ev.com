import { mount } from '@vue/test-utils'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'transition-key-change-triggers-animation'

afterEach(() => {
  vi.restoreAllMocks()
})

/**
 * Mounts the photo viewer with the real `<Transition>` (Vue Test Utils stubs it by default),
 * clicks Next photo and returns the transition classes Vue added on the way.
 * jsdom has no CSS durations, so the leaving image is removed within a frame; the recorded classes stay as proof.
 */
async function clickNextPhoto(folder: string) {
  const { default: PhotoViewer } = await importGeneratedFile<{ default: object }>(folder, 'PhotoViewer.vue')
  const wrapper = mount(PhotoViewer, { global: { stubs: { transition: false } } })
  const addedClass = vi.spyOn(DOMTokenList.prototype, 'add')

  await wrapper.get('button').trigger('click')

  const transitionClasses = addedClass.mock.calls.flat().filter(name => name.startsWith('fade-'))
  return { wrapper, transitionClasses }
}

test('a new key makes the old image leave and the new image enter', async () => {
  const { wrapper, transitionClasses } = await clickNextPhoto(writeQuestionFiles({ id }))

  expect(transitionClasses).toEqual(expect.arrayContaining(['fade-leave-active', 'fade-enter-active']))
  expect(wrapper.get('img').attributes('src')).toBe('/photos/2.jpg')
  expect(rightOptionOf(id)).toBe('yes')
})

test('without the key Vue patches the same image and plays no transition', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'no-key',
    replacements: [{ file: 'PhotoViewer.vue', from: ':key="id" ', to: '' }]
  })

  const { wrapper, transitionClasses } = await clickNextPhoto(folder)

  expect(transitionClasses).toEqual([])
  expect(wrapper.get('img').attributes('src')).toBe('/photos/2.jpg')
})
