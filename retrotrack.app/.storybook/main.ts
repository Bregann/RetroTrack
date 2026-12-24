import { defineMain } from '@storybook/react-native-web-vite/node'
import path from 'node:path'
import type { Plugin } from 'vite'

const root = path.resolve(import.meta.dirname, '..')
const mock = (file: string) => path.join(import.meta.dirname, 'mocks', file)

// Modules that reach outside the browser (the API, the keychain, the navigator), swapped for stand-ins that read the
// story's parameters. App files are matched by the file they resolve to, so `@/helpers/apiClient` and `../apiClient`
// (the mutation hooks) are both caught; packages are matched by name
const mockedFiles: Record<string, string> = {
  [path.join(root, 'helpers/apiClient.ts')]: mock('apiClient.ts'),
  [path.join(root, 'context/authContext.tsx')]: mock('authContext.tsx'),
  [path.join(root, 'context/themeContext.tsx')]: mock('themeContext.tsx'),
}

const mockedPackages: Record<string, string> = {
  'expo-router': mock('expoRouter.tsx'),
}

const storyMocks = (): Plugin => ({
  name: 'retrotrack-story-mocks',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (importer === undefined || importer.startsWith(path.join(import.meta.dirname, 'mocks'))) {
      return null
    }

    if (mockedPackages[source] !== undefined) {
      return mockedPackages[source]
    }

    // `@/` imports usually arrive here already made absolute by the alias below
    if (!source.startsWith('.') && !source.startsWith('@/') && !path.isAbsolute(source)) {
      return null
    }

    const resolved = await this.resolve(source, importer, { ...options, skipSelf: true })
    return resolved !== null ? mockedFiles[resolved.id.split('?')[0]] ?? null : null
  },
})

type Alias = { find: string | RegExp, replacement: string }

const toAliasList = (alias: unknown): Alias[] => Array.isArray(alias)
  ? alias as Alias[]
  : Object.entries((alias ?? {}) as Record<string, string>).map(([find, replacement]) => ({ find, replacement }))

// Stories sit next to their component: components/<feature>/<Component>.stories.tsx
export default defineMain({
  stories: ['../components/**/*.stories.tsx'],
  addons: ['@storybook/addon-vitest', '@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: {
    name: '@storybook/react-native-web-vite',
    // Expo's bundler runs the worklets Babel plugin; without it Reanimated's animated styles never update on the web
    options: { pluginReactOptions: { babel: { plugins: ['react-native-worklets/plugin'] } } },
  },
  core: { disableTelemetry: true },
  viteFinal: (config) => ({
    ...config,
    plugins: [storyMocks(), ...(config.plugins ?? [])],
    resolve: {
      ...config.resolve,
      // The app's `@/` imports (tsconfig paths)
      alias: [{ find: /^@\//, replacement: `${root}/` }, ...toAliasList(config.resolve?.alias)],
    },
  }),
})
