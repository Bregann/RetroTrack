import { defineMain } from '@storybook/nextjs-vite/node'
import path from 'node:path'
import type { Plugin } from 'vite'

const root = path.resolve(import.meta.dirname, '..')
const mock = (file: string) => path.join(import.meta.dirname, 'mocks', file)

// Modules that reach outside the browser, swapped for stand-ins that read the story's parameters. They're matched by
// the file they resolve to, so `@/helpers/apiClient` and `../apiClient` (the mutation hooks) are both caught
const mockedModules: Record<string, string> = {
  [path.join(root, 'helpers/apiClient.ts')]: mock('apiClient.ts'),
  [path.join(root, 'context/authContext.tsx')]: mock('authContext.tsx'),
}

type Alias = { find: string | RegExp, replacement: string }

const toAliasList = (alias: unknown): Alias[] => Array.isArray(alias)
  ? alias as Alias[]
  : Object.entries((alias ?? {}) as Record<string, string>).map(([find, replacement]) => ({ find, replacement }))

const storyMocks = (): Plugin => ({
  name: 'retrotrack-story-mocks',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (importer === undefined || importer.startsWith(path.join(import.meta.dirname, 'mocks'))) {
      return null
    }

    const resolved = await this.resolve(source, importer, { ...options, skipSelf: true })
    return resolved !== null ? mockedModules[resolved.id.split('?')[0]] ?? null : null
  },
})

// Stories sit next to their component: components/<feature>/<Component>.stories.tsx
export default defineMain({
  stories: ['../components/**/*.stories.tsx'],
  addons: ['@storybook/addon-vitest', '@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/nextjs-vite',
  core: { disableTelemetry: true },
  viteFinal: (config) => ({
    ...config,
    plugins: [storyMocks(), ...(config.plugins ?? [])],
    resolve: {
      ...config.resolve,
      // The site's `@/` imports (tsconfig paths)
      alias: [{ find: /^@\//, replacement: `${root}/` }, ...toAliasList(config.resolve?.alias)],
    },
  }),
})
