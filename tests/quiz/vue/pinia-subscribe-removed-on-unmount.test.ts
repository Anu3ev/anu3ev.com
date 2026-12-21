import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-subscribe-removed-on-unmount'

const subscription = `counter.$subscribe(() => {
  console.log('Count changed')
})`

afterEach(() => {
  vi.restoreAllMocks()
})

/** Clicks "Add", "Hide logger" and "Add" again, and returns how many times the subscription logged. */
async function logCountAfterHiding({ variant, replacements = [] }: { variant: string, replacements?: { file: string, from: string, to: string }[] }) {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id, variant, replacements })
  const { default: App } = await importGeneratedFile<{ default: object }>(folder, 'App.vue')
  const wrapper = mount(App, { global: { plugins: [createPinia()] } })
  const button = (label: string) => wrapper.findAll('button').find(candidate => candidate.text() === label)!

  await button('Add').trigger('click')
  await flushPromises()
  const logsWhileShown = log.mock.calls.length
  await button('Hide logger').trigger('click')
  await button('Add').trigger('click')
  await flushPromises()

  return { logsWhileShown, logsInTotal: log.mock.calls.length, loggerShown: wrapper.text().includes('Logger is on') }
}

test('the subscription logs while CountLogger is shown and is removed when it unmounts', async () => {
  const { logsWhileShown, logsInTotal, loggerShown } = await logCountAfterHiding({ variant: 'as-shown' })

  expect(logsWhileShown).toBe(1)
  expect(loggerShown).toBe(false)
  expect(logsInTotal).toBe(1)
  expect(rightOptionOf(id)).toBe('no')
})

test('with { detached: true } the subscription keeps logging after unmount', async () => {
  const { logsWhileShown, logsInTotal } = await logCountAfterHiding({
    variant: 'detached',
    replacements: [{ file: 'CountLogger.vue', from: subscription, to: subscription.replace(/\}\)$/, '}, { detached: true })') }]
  })

  expect(logsWhileShown).toBe(1)
  expect(logsInTotal).toBe(2)
})
