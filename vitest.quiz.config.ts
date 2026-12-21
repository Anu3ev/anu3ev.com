import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

/**
 * Answer tests: one file per quiz question proves its right option on the installed library versions.
 * They mount the question's own code in jsdom (compiled by @vitejs/plugin-vue) or type-check it with vue-tsc.
 */
export default defineConfig({
  plugins: [vue()],
  test: {
    include: ['tests/quiz/**/*.test.ts'],
    environment: 'jsdom',
    testTimeout: 60_000
  }
})
