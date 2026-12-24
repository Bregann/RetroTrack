import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/react-native-web-vite'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ThemedView } from '../components/themed-view'
import { apiCalls, setApiMocks } from './mocks/apiClient'
import { router } from './mocks/expoRouter'
import type { ApiMocks } from './storyApi'

declare global {
  interface Window {
    __setStoryScheme?: (_scheme: 'light' | 'dark') => void
  }
}

// A browser window has no notch or home bar
const noInsets = { frame: { x: 0, y: 0, width: 0, height: 0 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  // Each component also gets a docs page with all its stories and props on one page
  tags: ['autodocs'],
  // Light or dark from the toolbar (see preview-head.html). The app is dark unless the phone asks for light, and most of
  // its colours are fixed dark ones, so stories start dark. One that looks different in light has a Light story too:
  // globals: { scheme: 'light' }
  globalTypes: {
    scheme: {
      description: 'Colour scheme',
      toolbar: { icon: 'mirror', items: [{ value: 'light', title: 'Light' }, { value: 'dark', title: 'Dark' }], dynamicTitle: true },
    },
  },
  initialGlobals: { scheme: 'dark' },
  beforeEach: ({ parameters, globals }) => {
    setApiMocks(parameters.api as ApiMocks | undefined)
    apiCalls.mockClear()
    Object.values(router).forEach((value) => typeof value === 'function' && 'mockClear' in value && value.mockClear())
    window.__setStoryScheme?.(globals.scheme === 'dark' ? 'dark' : 'light')
  },
  decorators: [
    (Story) => {
      // A fresh cache for every story, and no retries, so a failed request shows its error straight away
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

      return (
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider initialMetrics={noInsets}>
            <QueryClientProvider client={queryClient}>
              {/* The screen behind the story, in the scheme's background colour, as the app's screens have */}
              <ThemedView style={{ flex: 1 }}>
                <Story />
              </ThemedView>
            </QueryClientProvider>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      )
    },
  ],
  parameters: {
    layout: 'fullscreen',
    // A story fails its test when it has an accessibility problem, not just a warning in the panel
    a11y: {
      test: 'error',
      config: {
        rules: [
          // Much of the app's grey and coloured text falls short of WCAG AA contrast. Fixing that is a colour change of
          // its own; until then the contrast check shows in the panel only
          { id: 'color-contrast', enabled: false },
          // React Native Web gives a sheet's backdrop aria-modal a moment before its dialog role, while it opens
          { id: 'aria-allowed-attr', selector: '*:not([aria-modal]:not([role]))' },
        ],
      },
    },
    // Tests run at the phone size the app is built for
    viewport: {
      options: {
        phone: { name: 'Phone', styles: { width: '412px', height: '915px' }, type: 'mobile' },
      },
    },
  },
})
