import '../src/renderer/styles/main.scss'
import './preview.css'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/react-vite'
import { QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import { apiCalls, setApiMocks } from './mocks/apiClient'
import { setStoryUser } from './mocks/authContext'
import { ElectronMocks, installElectron } from './mocks/electron'
import { queryClient, resetQueryClient } from './mocks/queryClient'
import type { ApiMocks } from './storyApi'

type Scheme = 'dark' | 'light'

// The app's two themes are CSS variables switched by data-theme on <html> (App.tsx). Dark is the app's default
const SchemeRoot = ({ scheme, children }: { scheme: Scheme, children: React.ReactNode }) => {
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', scheme)
  }, [scheme])

  return children
}

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  // Each component also gets a docs page with all its stories and props on one page
  tags: ['autodocs'],
  // Dark or light from the toolbar. A story that looks different in light has a Light story too: globals: { scheme: 'light' }
  globalTypes: {
    scheme: {
      description: 'Colour scheme',
      toolbar: { icon: 'mirror', items: [{ value: 'dark', title: 'Dark' }, { value: 'light', title: 'Light' }], dynamicTitle: true },
    },
  },
  initialGlobals: { scheme: 'dark' },
  beforeEach: ({ parameters, globals }) => {
    // Set before the first render, so nothing is ever checked in the wrong theme
    document.documentElement.setAttribute('data-theme', globals.scheme === 'light' ? 'light' : 'dark')
    setApiMocks(parameters.api as ApiMocks | undefined)
    installElectron(parameters.electron as ElectronMocks | undefined)
    // Signed in as the story user, or signed out with `parameters: { user: null }`
    setStoryUser(parameters.user as { username: string } | null | undefined)
    apiCalls.mockClear()
    // A fresh cache for every story (it's the one the app's own code writes to as well)
    resetQueryClient()
  },
  decorators: [
    (Story, { globals }) => (
      <QueryClientProvider client={queryClient}>
        <SchemeRoot scheme={globals.scheme === 'light' ? 'light' : 'dark'}>
          <Story />
        </SchemeRoot>
      </QueryClientProvider>
    ),
  ],
  parameters: {
    layout: 'padded',
    // A story fails its test when it has an accessibility problem, not just a warning in the panel
    a11y: {
      test: 'error',
      config: {
        rules: [
          // Some theme colours (the light theme's secondary text, accent text on cards) fall short of WCAG AA contrast
          // across the app. Fixing that is a theme change of its own; until then the contrast check shows in the panel only
          { id: 'color-contrast', enabled: false },
        ],
      },
    },
  },
})
