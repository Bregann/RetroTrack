import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, screen, waitFor } from 'storybook/test'
import { daysFromNow } from '../../../.storybook/dates'
import { apiCalls } from '../../../.storybook/mocks/apiClient'
import { apiError, apiLoading } from '../../../.storybook/storyApi'
import type { PlaylistItem } from '@/interfaces/api/playlists/GetPlaylistResponse'
import LoggedInPlaylistsComponent from './LoggedInPlaylistsComponent'

const playlist = (id: string, name: string, createdBy: string, likes: number, createdDaysAgo: number): PlaylistItem => ({
  id,
  name,
  description: `${name}, start to finish`,
  numberOfLikes: likes,
  numberOfGames: 4,
  createdAt: daysFromNow(-createdDaysAgo),
  updatedAt: daysFromNow(-1),
  createdBy,
  icons: ['/Images/000001.png', '/Images/000002.png'],
  isPublic: true,
})

const mine = [playlist('p1', 'Sonic marathon', 'RetroBen', 3, 10), playlist('p2', 'Short RPGs', 'RetroBen', 8, 40)]
const others = [playlist('p3', 'Every Zelda', 'LinkFan', 52, 5), playlist('p4', 'Arcade classics', 'Pixel', 20, 90)]

const playlists = (user: PlaylistItem[], publicPlaylists: PlaylistItem[], liked: PlaylistItem[]) => ({
  'GET /api/playlists/GetUserPlaylists': { playlists: user },
  'GET /api/playlists/GetPublicPlaylists': { playlists: publicPlaylists },
  'GET /api/playlists/GetUserLikedPlaylists': { playlists: liked },
})

const meta = {
  component: LoggedInPlaylistsComponent,
  parameters: {
    layout: 'fullscreen',
    api: playlists(mine, [...mine, ...others], [others[0]]),
  },
} satisfies Meta<typeof LoggedInPlaylistsComponent>

export default meta
type Story = StoryObj<typeof meta>

export const WithPlaylists: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText('Sonic marathon')).toBeVisible()
    await expect(canvas.getByText('Showing all 2 playlists')).toBeVisible()

    // Searching narrows the list, and the clear button puts it back
    await userEvent.type(canvas.getByPlaceholderText('Search playlists...'), 'rpg')
    await expect(canvas.getByText('Showing 1 of 2 playlists')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))
    await expect(canvas.getByText('Showing all 2 playlists')).toBeVisible()

    // A new playlist goes to the API
    await userEvent.click(canvas.getByRole('button', { name: 'Create New Playlist' }))
    await userEvent.type(await screen.findByRole('textbox', { name: /Playlist Name/ }), 'Christmas games')
    await userEvent.click(screen.getByRole('button', { name: 'Create Playlist' }))
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('POST', '/api/playlists/AddNewPlaylist', {
      playlistName: 'Christmas games',
      description: '',
      isPublic: false,
    }))
    await expect(await screen.findByText('Playlist "Christmas games" created successfully!')).toBeVisible()
  },
}

/** The public tab, sorted by likes */
export const MostLikedPublic: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('tab', { name: /Public Playlists/ }))
    await userEvent.click(canvas.getByRole('button', { name: 'Most Liked' }))
    await expect(canvas.getByText('Showing all 4 playlists')).toBeVisible()
  },
}

export const NoPlaylists: Story = {
  parameters: { api: playlists([], [], []) },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Create a Playlist')).toBeVisible()
    await expect(canvas.getByText('No playlists found.')).toBeVisible()
  },
}

export const Loading: Story = {
  parameters: { api: { ...playlists(mine, others, []), 'GET /api/playlists/GetUserPlaylists': apiLoading } },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByText('Loading playlists...')).toBeVisible())
  },
}

export const LoadFails: Story = {
  parameters: { api: { ...playlists(mine, others, []), 'GET /api/playlists/GetPublicPlaylists': apiError(500, 'Server down') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Failed to load playlists. Please try again later.')).toBeVisible()
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
