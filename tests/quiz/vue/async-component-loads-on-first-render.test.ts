import { flushPromises, mount } from '@vue/test-utils'
import { expect, test, vi } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'async-component-loads-on-first-render'

/** A test-only counter module; the loader in Dashboard.vue bumps it each time it runs. */
const loadCounterSource = 'export const chartLoads = { count: 0 }\n'

test('the loader runs on the first Toggle chart click and never again', async () => {
  const folder = writeQuestionFiles({
    id,
    extraFiles: { 'loadCounter.js': loadCounterSource },
    replacements: [
      {
        file: 'Dashboard.vue',
        from: 'import { defineAsyncComponent, ref } from \'vue\'',
        to: 'import { defineAsyncComponent, ref } from \'vue\'\nimport { chartLoads } from \'./loadCounter.js\''
      },
      {
        file: 'Dashboard.vue',
        from: '() => import(\'./Chart.vue\')',
        to: '() => {\n  chartLoads.count += 1\n  return import(\'./Chart.vue\')\n}'
      }
    ]
  })
  const { chartLoads } = await importGeneratedFile<{ chartLoads: { count: number } }>(folder, 'loadCounter.js')
  const { default: Dashboard } = await importGeneratedFile<{ default: object }>(folder, 'Dashboard.vue')
  const wrapper = mount(Dashboard)
  const toggle = wrapper.get('button')
  await flushPromises()
  expect(chartLoads.count).toBe(0)

  await toggle.trigger('click')
  await vi.waitFor(() => expect(wrapper.text()).toContain('Sales chart'))
  expect(chartLoads.count).toBe(1)

  await toggle.trigger('click')
  expect(wrapper.text()).not.toContain('Sales chart')
  await toggle.trigger('click')
  await flushPromises()
  expect(wrapper.text()).toContain('Sales chart')
  expect(chartLoads.count).toBe(1)
  expect(rightOptionOf(id)).toBe('first-show')
})
