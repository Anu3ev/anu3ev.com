import { createPinia, setActivePinia } from 'pinia'
import { createApp } from 'vue'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-plugin-needs-app-install'

interface PluginModule { secretPlugin: () => { secret: string } }
interface StoreModule { useCounterStore: () => { secret?: string } }

/** Imports the plugin and the store exactly as the question's test file does. */
async function questionModules() {
  const folder = writeQuestionFiles({ id })
  const { secretPlugin } = await importGeneratedFile<PluginModule>(folder, 'stores/secretPlugin.js')
  const { useCounterStore } = await importGeneratedFile<StoreModule>(folder, 'stores/counter.js')
  return { secretPlugin, useCounterStore }
}

test('a pinia that is only made active does not apply its plugins, so the expectation fails', async () => {
  const { secretPlugin, useCounterStore } = await questionModules()

  setActivePinia(createPinia().use(secretPlugin))
  const counter = useCounterStore()

  expect(counter.secret).toBeUndefined()
  expect(rightOptionOf(id)).toBe('no')
})

test('after app.use(pinia) the plugin adds secret to new stores', async () => {
  const { secretPlugin, useCounterStore } = await questionModules()

  const pinia = createPinia().use(secretPlugin)
  createApp({}).use(pinia)
  setActivePinia(pinia)
  const counter = useCounterStore()

  expect(counter.secret).toBe('the cake is a lie')
  expect(Object.keys(counter)).toContain('secret')
})
