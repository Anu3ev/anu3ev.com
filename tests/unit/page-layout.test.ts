import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const PAGES_DIRECTORY = new URL('../../app/pages/', import.meta.url)

/**
 * Site-wide features, such as the seasonal theme, live in `app/layouts/default.vue`. A page that picks another layout
 * would silently lose them, so every page must keep the default one.
 */
describe('page layouts', () => {
  it('keeps every page on the default layout', () => {
    const pages = readdirSync(PAGES_DIRECTORY, { recursive: true, encoding: 'utf8' }).filter(path => path.endsWith('.vue'))
    expect(pages.length).toBeGreaterThan(0)

    for (const page of pages) {
      const source = readFileSync(new URL(page, PAGES_DIRECTORY), 'utf8')
      expect(source, page).not.toMatch(/\blayout\s*:/)
    }
  })
})
