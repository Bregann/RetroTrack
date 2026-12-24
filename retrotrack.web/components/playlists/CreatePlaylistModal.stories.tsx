import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import CreatePlaylistModal from './CreatePlaylistModal'

const meta = {
  component: CreatePlaylistModal,
  args: { opened: true, onClose: fn() },
} satisfies Meta<typeof CreatePlaylistModal>

export default meta
type Story = StoryObj<typeof meta>

// The modal renders in a portal outside the story's canvas, so these look in the whole page
export const Create: Story = {
  play: async ({ args, userEvent }) => {
    await screen.findByRole('dialog')

    await userEvent.type(screen.getByRole('textbox', { name: /Playlist Name/ }), '  Sonic marathon  ')
    await userEvent.type(screen.getByRole('textbox', { name: 'Description (Optional)' }), 'Every Sonic game')
    await userEvent.click(screen.getByRole('checkbox', { name: /Make playlist public/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Create Playlist' }))

    // The name is trimmed before it's sent
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('POST', '/api/playlists/AddNewPlaylist', {
      playlistName: 'Sonic marathon',
      description: 'Every Sonic game',
      isPublic: true,
    }))
    await expect(await screen.findByText('Playlist "Sonic marathon" created successfully!')).toBeVisible()
    await expect(args.onClose).toHaveBeenCalled()
  },
}

/** A name that's too short isn't sent */
export const NameTooShort: Story = {
  play: async ({ userEvent }) => {
    await screen.findByRole('dialog')
    await userEvent.type(screen.getByRole('textbox', { name: /Playlist Name/ }), 'ab')
    await userEvent.click(screen.getByRole('button', { name: 'Create Playlist' }))

    await expect(await screen.findByText('Playlist name must be at least 3 characters long')).toBeVisible()
    await expect(apiCalls).not.toHaveBeenCalled()
  },
}

/** While saving, cancel can't be pressed */
export const Saving: Story = {
  parameters: { api: { 'POST /api/playlists/AddNewPlaylist': apiLoading } },
  play: async ({ userEvent }) => {
    await screen.findByRole('dialog')
    await userEvent.type(screen.getByRole('textbox', { name: /Playlist Name/ }), 'Sonic marathon')
    await userEvent.click(screen.getByRole('button', { name: 'Create Playlist' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled())
  },
}

/** The API says no: the modal stays open and says why */
export const CreateFails: Story = {
  parameters: { api: { 'POST /api/playlists/AddNewPlaylist': apiError(400, 'You already have a playlist with that name') } },
  play: async ({ args, userEvent }) => {
    await screen.findByRole('dialog')
    await userEvent.type(screen.getByRole('textbox', { name: /Playlist Name/ }), 'Sonic marathon')
    await userEvent.click(screen.getByRole('button', { name: 'Create Playlist' }))

    await expect(await screen.findByText('You already have a playlist with that name')).toBeVisible()
    await expect(args.onClose).not.toHaveBeenCalled()
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
