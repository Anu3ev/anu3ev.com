import { nextTick } from 'vue'
import { afterEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'pinia-use-store-before-install-throws'

const storeCall = `const userStore = useUserStore()
console.log(userStore.name)

`

afterEach(() => {
  vi.restoreAllMocks()
})

test('useUserStore() before createPinia() throws, so nothing mounts', async () => {
  document.body.innerHTML = '<div id="app"></div>'
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })

  await expect(importGeneratedFile(folder, 'main.js')).rejects.toThrow('getActivePinia()')
  expect(log).not.toHaveBeenCalled()
  expect(document.querySelector('h1')).toBeNull()
  expect(rightOptionOf(id)).toBe('throws')
})

test('the same call after app.use(pinia) logs Ann and the app mounts', async () => {
  document.body.innerHTML = '<div id="app"></div>'
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const folder = writeQuestionFiles({
    id,
    variant: 'after-install',
    replacements: [
      { file: 'main.js', from: storeCall, to: '' },
      { file: 'main.js', from: 'createApp(App).use(pinia).mount(\'#app\')', to: `createApp(App).use(pinia).mount('#app')\n\n${storeCall.trim()}` }
    ]
  })

  await importGeneratedFile(folder, 'main.js')
  await nextTick()

  expect(log).toHaveBeenCalledExactlyOnceWith('Ann')
  expect(document.querySelector('h1')?.textContent).toBe('Shop')
})
