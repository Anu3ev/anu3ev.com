import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import { importGeneratedFile, rightOptionOf, writeQuestionFiles } from '../support/question-files'

const id = 'composable-action-passes-own-id'

/** Mounts `SettingsPage` from one variant of the question code, clicks "Billing" and returns the line under the tabs. */
async function clickBillingTab(folder: string) {
  const { default: SettingsPage } = await importGeneratedFile<{ default: object }>(folder, 'SettingsPage.vue')
  const wrapper = mount(SettingsPage)
  await wrapper.get('button[title="Show Billing"]').trigger('click')
  return wrapper.get('p').text()
}

test('select() calls selectTab() with no id, so the model becomes undefined', async () => {
  const folder = writeQuestionFiles({ id })

  expect(await clickBillingTab(folder)).toBe('Selected tab: undefined')
  expect(rightOptionOf(id)).toBe('undefined')
})

test('passing the composable id to selectTab() selects the billing tab', async () => {
  const folder = writeQuestionFiles({
    id,
    variant: 'passes-id',
    replacements: [{ file: 'useTab.js', from: 'tabs.selectTab()', to: 'tabs.selectTab(toValue(id))' }]
  })

  expect(await clickBillingTab(folder)).toBe('Selected tab: billing')
  expect(rightOptionOf(id)).not.toBe('billing')
})
