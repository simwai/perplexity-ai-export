/**
 * Vitest configuration for the Perplexity History Export test suite.
 * Node environment, 30s test timeout, setup file for shared browser instance,
 * and v8 coverage with dist/node_modules/test files excluded.
 */
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./test/setup.ts'],
    testTimeout: 30000,
    hookTimeout: 10000,
    exclude: ['dist/**', 'node_modules/**', '.opencode/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: [
        'dist/**',
        'node_modules/**',
        'test/**',
        '**/*.spec.ts',
        '**/*.test.ts',
        '.opencode/',
      ],
    },
  },
})
