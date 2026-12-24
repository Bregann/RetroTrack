import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, waitFor } from 'storybook/test'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { router } from '../../.storybook/mocks/expoRouter'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import HomeScreen from '@/app/(tabs)/index'
import type { GetMobileHomeDataResponse } from '@/interfaces/api/users/GetMobileHomeDataResponse'

// The Home tab, the first screen after signing in: the whole screen, with its data from the (story) API
const homeData: GetMobileHomeDataResponse = {
  username: 'Bregann',
  profileImageUrl: '/UserPic/Bregann.png',
  hardcorePoints: 12345,
  softcorePoints: 678,
  trackedGamesCount: 14,
  playlistCount: 3,
  lastPlayedGame: {
    gameId: 228,
    title: 'Super Mario World',
    gameIcon: '/Images/066593.png',
    consoleName: 'SNES',
    consoleType: 0,
    achievementCount: '96',
    points: '715',
  },
  recentDays: [
    {
      date: '24 December 2026',
      newSets: [{ gameId: 1, title: 'Sonic the Hedgehog 3', gameIcon: '/Images/1.png', consoleName: 'Mega Drive', consoleType: 3, achievementCount: '42', points: '400' }],
      updatedSets: [{ gameId: 2, title: 'Crash Bandicoot', gameIcon: '/Images/2.png', consoleName: 'PlayStation', consoleType: 1, achievementCount: '30', points: '310' }],
    },
    { date: '23 December 2026', newSets: [], updatedSets: [] },
  ],
}

const homeDataUrl = 'GET /api/Users/GetMobileHomeData'

// Each story gives the whole of its `api`: Storybook merges objects in parameters, so a story's response would mix
// with one set on the meta

const meta = {
  title: 'Screens/Home',
  component: HomeScreen,
} satisfies Meta<typeof HomeScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Loaded: Story = {
  play: async ({ canvas, step, userEvent }) => {
    await expect(await canvas.findByText('Welcome back, Bregann!')).toBeVisible()
    await expect(canvas.getByText('14 tracked · 12,345 HC · 678 Casual')).toBeVisible()
    await expect(canvas.getByText('No activity this day')).toBeVisible()

    await step('Opens the last played game', async () => {
      await userEvent.click(canvas.getByRole('button', { name: /Super Mario World/ }))
      await expect(router.navigate).toHaveBeenCalledWith('/game/228')
    })

    await step('Asks RetroAchievements for a profile update', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Update Profile' }))
      await expect(apiCalls).toHaveBeenCalledWith('POST', '/api/users/UpdateUserGames', undefined)
      await expect(await canvas.findByText('Updating...')).toBeVisible()
    })
  },
  parameters: {
    api: {
      [homeDataUrl]: homeData,
      'POST /api/users/UpdateUserGames': { success: true },
      'GET /api/users/CheckUserUpdateProcessingState': false,
    },
  },
}

/** A new account: nothing played and no set updates yet */
export const Empty: Story = {
  parameters: { api: { [homeDataUrl]: { ...homeData, trackedGamesCount: 0, hardcorePoints: 0, softcorePoints: 0, lastPlayedGame: null, recentDays: [] } } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('No games played yet')).toBeVisible()
    await expect(canvas.queryByText('✨ New Sets')).toBeNull()
  },
}

export const Loading: Story = {
  parameters: { api: { [homeDataUrl]: apiLoading } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Loading your retro world...')).toBeVisible()
  },
}

export const Failed: Story = {
  parameters: { api: { [homeDataUrl]: apiError(500, 'Server down') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Failed to load data')).toBeVisible()
  },
}

/** The update request was turned down: the button comes back so it can be tried again */
export const UpdateRefused: Story = {
  parameters: { api: { [homeDataUrl]: homeData, 'POST /api/users/UpdateUserGames': { success: false, reason: 'Updated too recently' } } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Update Profile' }))
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('POST', '/api/users/UpdateUserGames', undefined))
    await expect(await canvas.findByRole('button', { name: 'Update Profile' })).toBeEnabled()
  },
}

/** Light: the screen behind the cards turns white when the phone is in light mode */
export const Light: Story = {
  globals: { scheme: 'light' },
  parameters: { api: { [homeDataUrl]: homeData } },
  play: async ({ canvas }) => {
    const welcome = await canvas.findByText('Welcome back, Bregann!')
    const background = welcome.closest('[style*="background-color"]')

    await expect(background === null ? null : getComputedStyle(background).backgroundColor).toBe('rgb(255, 255, 255)')
  },
}
