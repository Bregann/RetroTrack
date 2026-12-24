import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, screen, waitFor } from 'storybook/test'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import type { GetRecentlyAddedAndUpdatedGamesResponse, Set } from '@/interfaces/api/games/GetRecentlyAddedAndUpdatedGamesResponse'
import HomeComponent from './HomeComponent'

const set = (gameId: number, title: string, consoleName: string, consoleType: number): Set => ({
  gameId,
  title,
  gameIcon: `/Images/${String(gameId).padStart(6, '0')}.png`,
  consoleName,
  consoleType,
  achievementCount: '42',
  points: '400',
})

const recentSets: GetRecentlyAddedAndUpdatedGamesResponse = {
  days: [
    {
      date: 'Today',
      newSets: [set(1, 'Sonic the Hedgehog', 'Mega Drive', 1), set(2, 'Super Mario World', 'SNES', 3)],
      updatedSets: [set(3, 'Pokemon Red Version', 'Game Boy', 4)],
    },
    {
      date: 'Yesterday',
      newSets: [set(4, 'Crash Bandicoot', 'PlayStation', 12)],
      updatedSets: [],
    },
  ],
}

const meta = {
  component: HomeComponent,
  parameters: {
    layout: 'fullscreen',
    api: { 'GET /api/games/GetRecentlyAddedAndUpdatedGames': recentSets },
  },
} satisfies Meta<typeof HomeComponent>

export default meta
type Story = StoryObj<typeof meta>

export const RecentSets: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText('Sonic the Hedgehog')).toBeVisible()
    await expect(canvas.getByText('Yesterday')).toBeVisible()

    // A set opens the game modal, which asks the API for the signed-in user's progress on it
    await userEvent.click(canvas.getByText('Super Mario World'))
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('GET', '/api/games/GetGameInfoForUser/2', undefined))
    await expect(await screen.findByRole('dialog')).toBeVisible()
  },
}

/** Signed out, the public game modal opens instead */
export const SignedOut: Story = {
  parameters: { user: null },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByText('Crash Bandicoot'))
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('GET', '/api/games/getPublicSpecificGameInfo/4', undefined))
  },
}

export const NoSets: Story = {
  parameters: { api: { 'GET /api/games/GetRecentlyAddedAndUpdatedGames': { days: [] } } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Welcome to RetroTrack')).toBeVisible()
    await expect(canvas.queryByText('New Sets')).toBeNull()
  },
}

export const Loading: Story = {
  parameters: { api: { 'GET /api/games/GetRecentlyAddedAndUpdatedGames': apiLoading } },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByText('Loading latest sets...')).toBeVisible())
  },
}

export const LoadFails: Story = {
  parameters: { api: { 'GET /api/games/GetRecentlyAddedAndUpdatedGames': apiError(500, 'RetroAchievements is down') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('An error occurred: RetroAchievements is down')).toBeVisible()
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
