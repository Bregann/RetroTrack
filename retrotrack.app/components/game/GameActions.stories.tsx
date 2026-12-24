import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, screen, waitFor } from 'storybook/test'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import type { PlaylistItem } from '@/interfaces/api/playlists/GetPlaylistResponse'
import { GameActions } from './GameActions'

const playlist = (id: string, name: string, numberOfGames: number): PlaylistItem => ({
  id,
  name,
  description: '',
  numberOfLikes: 0,
  numberOfGames,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  createdBy: 'Bregann',
  icons: [],
  isPublic: false,
})

const myPlaylists = { playlists: [playlist('a', 'Platformers', 12), playlist('b', 'Christmas backlog', 4)] }

// GameActions imports the API client as `@/helpers/apiClient`, so these stories also prove the mock catches `@/` imports.
// "Christmas backlog" doesn't have the game yet, so "Platformers" does
const meta = {
  component: GameActions,
  args: { gameId: 228, gameTracked: false, playlistsWithoutGame: [{ id: 'b', name: 'Christmas backlog' }] },
} satisfies Meta<typeof GameActions>

export default meta
type Story = StoryObj<typeof meta>

export const NotTracked: Story = {
  parameters: { api: { 'POST /api/trackedgames/AddTrackedGame/228': true } },
  play: async ({ canvas, userEvent }) => {
    const track = canvas.getByRole('button', { name: 'Track Game' })
    await expect(track).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(track)
    await expect(apiCalls).toHaveBeenCalledWith('POST', '/api/trackedgames/AddTrackedGame/228', undefined)
  },
}

export const Tracked: Story = {
  args: { gameTracked: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Tracked' }))
    await expect(apiCalls).toHaveBeenCalledWith('DELETE', '/api/trackedgames/DeleteTrackedGame/228', undefined)
  },
}

/** The track request is still going: the button shows a spinner and can't be pressed again */
export const Tracking: Story = {
  parameters: { api: { 'POST /api/trackedgames/AddTrackedGame/228': apiLoading } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Track Game' }))
    await expect(await canvas.findByRole('progressbar', { name: 'Tracking' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Track Game' })).toHaveAttribute('aria-busy', 'true')
  },
}

export const PlaylistSheet: Story = {
  parameters: {
    api: {
      'GET /api/playlists/GetUserPlaylists': myPlaylists,
      'POST /api/playlists/AddGameToPlaylist': true,
      'DELETE /api/playlists/RemoveGamesFromPlaylist': true,
    },
  },
  play: async ({ canvas, step, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '📋 Playlists' }))

    const platformers = await screen.findByRole('checkbox', { name: /Platformers/ })
    const backlog = screen.getByRole('checkbox', { name: /Christmas backlog/ })
    await expect(platformers).toBeChecked()
    await expect(backlog).not.toBeChecked()

    await step('Adds the game to a playlist', async () => {
      await userEvent.click(backlog)
      await expect(apiCalls).toHaveBeenCalledWith('POST', '/api/playlists/AddGameToPlaylist', { playlistId: 'b', gameId: 228 })
    })

    await step('Takes it out of another', async () => {
      await waitFor(() => expect(screen.getByRole('checkbox', { name: /Platformers/ })).toBeEnabled())
      await userEvent.click(screen.getByRole('checkbox', { name: /Platformers/ }))
      await expect(apiCalls).toHaveBeenCalledWith('DELETE', '/api/playlists/RemoveGamesFromPlaylist', { playlistId: 'a', gameIds: [228] })
    })

    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(screen.queryByText('Add to playlist')).toBeNull())
  },
}

export const NoPlaylists: Story = {
  parameters: { api: { 'GET /api/playlists/GetUserPlaylists': { playlists: [] } } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '📋 Playlists' }))
    await expect(await screen.findByText(/You don't have any playlists yet/)).toBeVisible()
  },
}

export const PlaylistsLoading: Story = {
  parameters: { api: { 'GET /api/playlists/GetUserPlaylists': apiLoading } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '📋 Playlists' }))
    await expect(await screen.findByRole('progressbar', { name: 'Loading playlists' })).toBeVisible()
  },
}

/** The playlists didn't load. The sheet says there are none, the same as an account with none */
export const PlaylistsFailed: Story = {
  parameters: { api: { 'GET /api/playlists/GetUserPlaylists': apiError(500, 'Server down') } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '📋 Playlists' }))
    await expect(await screen.findByText(/You don't have any playlists yet/)).toBeVisible()
  },
}
