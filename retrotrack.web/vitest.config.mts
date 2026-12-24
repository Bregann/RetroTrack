import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import path from 'node:path'
import { defineConfig } from 'vitest/config'

// Every story is a test: it renders in a real Chromium, fails if it throws or has an accessibility problem, and runs its
// play function (clicks, typing, checks) if it has one. Run them with `npm test`, or from the Storybook UI.
// The unit project holds plain tests (`*.test.ts`), such as the check that every component has stories.
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        resolve: { alias: { '@': import.meta.dirname } },
        test: { name: 'unit', environment: 'node', include: ['**/*.test.ts'], exclude: ['node_modules/**', '.next/**'] },
      },
      {
        extends: true,
        plugins: [storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            // Playwright's own Chromium (`npx playwright install chromium`), or another one at CHROMIUM_PATH
            provider: playwright({ launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } }),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
