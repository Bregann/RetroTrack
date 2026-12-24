import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, waitFor, within } from 'storybook/test'
import { gameDetail } from '../../../.storybook/fixtures'
import { apiCalls } from '../../../.storybook/mocks/apiClient'
import { apiError, apiLoading } from '../../../.storybook/storyApi'
import GameDetailPage from './GameDetail'

const detailUrl = 'GET /api/Games/GetGameInfoForUser/228'

// A game's page: progress, achievements, details and images, and the buttons to play it or track it
const meta = {
  component: GameDetailPage,
  args: { gameId: 228, onBack: fn() },
  parameters: {
    layout: 'fullscreen',
    api: { [detailUrl]: gameDetail },
  },
} satisfies Meta<typeof GameDetailPage>

export default meta
type Story = StoryObj<typeof meta>

export const Loaded: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(await canvas.findByRole('heading', { name: 'Super Mario World', level: 1 })).toBeVisible()
    await expect(canvas.getByRole('heading', { name: 'Achievements (2 of 3)' })).toBeVisible()
    await expect(canvas.getByText('2/3 (67%)')).toBeVisible()
    await expect(canvas.getByText('3.5h')).toBeVisible()
    await expect(canvas.getByText('2 days ago')).toBeVisible()
    await expect(canvas.getByText('In Progress')).toBeVisible()

    await userEvent.click(canvas.getByRole('button', { name: '← Back to Library' }))
    await expect(args.onBack).toHaveBeenCalled()
  },
}

/** Tracking the game: tells the API, and the button shows it's tracked */
export const TrackGame: Story = {
  parameters: { api: { [detailUrl]: gameDetail, 'POST /api/TrackedGames/AddTrackedGame/228': {} } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: '+ Track Game' }))

    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('POST', '/api/TrackedGames/AddTrackedGame/228', undefined))
    // Still under the pointer, so it offers to untrack
    await expect(await canvas.findByRole('button', { name: '✕ Untrack' })).toBeVisible()
    await userEvent.unhover(canvas.getByRole('button', { name: '✕ Untrack' }))
    await expect(canvas.getByRole('button', { name: '✓ Tracked' })).toBeVisible()
  },
}

/** Every achievement opens over the page */
export const AllAchievements: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'View All →' }))

    const dialog = within(await screen.findByRole('dialog', { name: 'Achievements' }))
    // It fades in
    await waitFor(() => expect(dialog.getByText('Bowser Defeated')).toBeVisible())

    await userEvent.click(dialog.getByRole('button', { name: 'Close achievements' }))
    await expect(screen.queryByRole('dialog')).toBeNull()
  },
}

/** A game with no achievements yet: no achievement section or count */
export const NoAchievements: Story = {
  parameters: { api: { [detailUrl]: { ...gameDetail, achievements: [], lastPlayedUtc: null, totalSecondsPlayed: 0, players: 0 } } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'Super Mario World', level: 1 })).toBeVisible()
    await expect(canvas.queryByRole('heading', { name: /Achievements \(/ })).toBeNull()
    await expect(canvas.getByText('Never')).toBeVisible()
    await expect(canvas.getByText('Not Started')).toBeVisible()
  },
}

export const Loading: Story = {
  parameters: { api: { [detailUrl]: apiLoading } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Loading...')).toBeVisible()
  },
}

export const LoadError: Story = {
  parameters: { api: { [detailUrl]: apiError(500, 'Server down') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Failed to load game details.')).toBeVisible()
    await expect(canvas.getByRole('button', { name: '← Back to Library' })).toBeVisible()
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
