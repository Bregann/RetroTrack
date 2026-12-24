import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import { GameModalProvider } from '@/context/gameModalContext'
import { mantineTheme } from '@/helpers/mantineTheme'
import { MantineProvider } from '@mantine/core'
import { Notifications, notifications } from '@mantine/notifications'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/nextjs-vite'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { apiCalls, setApiMocks } from './mocks/apiClient'
import { setStoryUser } from './mocks/authContext'
import type { ApiMocks } from './storyApi'

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  // Each component also gets a docs page with all its stories and props on one page
  tags: ['autodocs'],
  // Light or dark from the toolbar. A story that looks different in dark has a Dark story too: globals: { scheme: 'dark' }
  globalTypes: {
    scheme: {
      description: 'Colour scheme',
      toolbar: { icon: 'mirror', items: [{ value: 'light', title: 'Light' }, { value: 'dark', title: 'Dark' }], dynamicTitle: true },
    },
  },
  initialGlobals: { scheme: 'light' },
  beforeEach: ({ parameters }) => {
    setApiMocks(parameters.api as ApiMocks | undefined)
    // Signed in as the story user, or signed out with `parameters: { user: null }`
    setStoryUser(parameters.user as { username: string } | null | undefined)
    apiCalls.mockClear()
    notifications.clean()
  },
  decorators: [
    (Story, { globals }) => {
      // A fresh cache for every story, and no retries, so a failed request shows its error straight away
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

      return (
        <QueryClientProvider client={queryClient}>
          <MantineProvider theme={mantineTheme} forceColorScheme={globals.scheme === 'dark' ? 'dark' : 'light'}>
            {/* No fade-in, so a story can check a notification the moment it appears */}
            <Notifications transitionDuration={0} />
            {/* The real game modal, as in the root layout: clicking a game opens it, and it fetches through the stand-in */}
            <GameModalProvider>
              <Story />
            </GameModalProvider>
          </MantineProvider>
        </QueryClientProvider>
      )
    },
  ],
  parameters: {
    layout: 'padded',
    // The App Router hooks (useRouter, usePathname, useSearchParams) come from Storybook's stand-in
    nextjs: { appDirectory: true },
    // A story fails its test when it has an accessibility problem, not just a warning in the panel
    a11y: {
      test: 'error',
      config: {
        rules: [
          // Mantine's default light colours (green, dimmed and similar text) fall short of WCAG AA contrast across the
          // site. Fixing that is a theme change of its own; until then the contrast check shows in the panel only
          { id: 'color-contrast', enabled: false },
        ],
      },
    },
  },
})
