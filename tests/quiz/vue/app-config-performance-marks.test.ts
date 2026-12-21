import { createApp } from 'vue'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'app-config-performance-marks'

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>'
})

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

test('with the setting on, Vue marks and measures init, render and patch of each component and logs nothing', async () => {
  const mark = vi.spyOn(window.performance, 'mark')
  const measure = vi.spyOn(window.performance, 'measure')
  const log = vi.spyOn(console, 'log')
  const folder = writeQuestionFiles({ id })

  await importGeneratedFile(folder, 'main.js')
  const measureNames = measure.mock.calls.map(([measureName]) => measureName)

  expect(measureNames).toEqual(expect.arrayContaining([
    '<App> init', '<App> render', '<App> patch',
    '<TotalLine> init', '<TotalLine> render', '<TotalLine> patch'
  ]))
  expect(mark).toHaveBeenCalled()
  expect(log).not.toHaveBeenCalled()
  expect(rightOptionOf(id)).toBe('performance-marks')
})

test('contrast: with the setting off, Vue makes no performance calls', async () => {
  const mark = vi.spyOn(window.performance, 'mark')
  const measure = vi.spyOn(window.performance, 'measure')
  const folder = writeQuestionFiles({
    id,
    variant: 'off',
    replacements: [{ file: 'main.js', from: 'app.config.performance = true', to: 'app.config.performance = false' }]
  })

  await importGeneratedFile(folder, 'main.js')

  expect(document.body.textContent).toBe('Total: 42')
  expect(mark).not.toHaveBeenCalled()
  expect(measure).not.toHaveBeenCalled()
})

test('development warnings still appear with the setting on', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const folder = writeQuestionFiles({ id })
  const { default: TotalLine } = await importGeneratedFile<{ default: object }>(folder, 'TotalLine.vue')
  const app = createApp(TotalLine, { total: 'forty-two' })

  app.config.performance = true
  app.mount('#app')

  expect(warn.mock.calls[0]?.[0]).toContain('Invalid prop: type check failed for prop "total"')
  expect(document.body.textContent).toBe('Total: forty-two')
  app.unmount()
})
