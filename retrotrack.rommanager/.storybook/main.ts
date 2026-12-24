import { defineMain } from '@storybook/react-vite/node'
import path from 'node:path'
import type { Plugin } from 'vite'

const renderer = path.resolve(import.meta.dirname, '../src/renderer')
const mock = (file: string) => path.join(import.meta.dirname, 'mocks', file)

// Modules that reach outside the browser, swapped for stand-ins that read the story's parameters. They're matched by
// the file they resolve to, so `../helpers/apiClient` and `../apiClient` (the mutation hooks) are both caught.
// The Electron bridge (window.electron, from main/preload.ts) isn't a module: preview.tsx puts a stand-in on window.
const mockedModules: Record<string, string> = {
  [path.join(renderer, 'helpers/apiClient.ts')]: mock('apiClient.ts'),
  [path.join(renderer, 'context/authContext.tsx')]: mock('authContext.tsx'),
  [path.join(renderer, 'helpers/queryClient.ts')]: mock('queryClient.ts'),
}

const storyMocks = (): Plugin => ({
  name: 'rommanager-story-mocks',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (importer === undefined || importer.startsWith(path.join(import.meta.dirname, 'mocks'))) {
      return null
    }

    const resolved = await this.resolve(source, importer, { ...options, skipSelf: true })
    return resolved !== null ? mockedModules[resolved.id.split('?')[0]] ?? null : null
  },
})

// Stories sit next to their component: src/renderer/components/<feature>/<Component>.stories.tsx
export default defineMain({
  stories: ['../src/renderer/components/**/*.stories.tsx'],
  addons: ['@storybook/addon-vitest', '@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/react-vite',
  core: { disableTelemetry: true },
  viteFinal: (config) => ({
    ...config,
    plugins: [storyMocks(), ...(config.plugins ?? [])],
  }),
})
