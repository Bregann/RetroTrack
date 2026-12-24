import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { electronCalls, emitElectronEvent } from '../../../.storybook/mocks/electron'
import TopMenuBar from './TopMenuBar'

const meta = {
  component: TopMenuBar,
  args: {
    onLogout: fn(),
    onSyncLibrary: fn(),
    theme: 'dark',
    onToggleTheme: fn(),
    onManageEmulators: fn(),
    onLibraryAction: fn(),
    searchQuery: '',
    onSearchChange: fn(),
  },
  parameters: { layout: 'fullscreen' },
  // As in App.tsx, the search box is controlled by its parent
  render: function Render(args) {
    const [searchQuery, setSearchQuery] = useState(args.searchQuery)

    return <TopMenuBar {...args} searchQuery={searchQuery} onSearchChange={(query) => { args.onSearchChange(query); setSearchQuery(query) }} />
  },
} satisfies Meta<typeof TopMenuBar>

export default meta
type Story = StoryObj<typeof meta>

export const LibraryMenu: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Library/ }))
    await userEvent.click(canvas.getByRole('button', { name: /Add Folder/ }))

    await expect(args.onLibraryAction).toHaveBeenCalledWith('add-folder')
    // The menu closes once something is picked
    await expect(canvas.queryByRole('button', { name: /Manage Folders/ })).toBeNull()
  },
}

export const AccountMenu: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Account/ }))
    await userEvent.click(canvas.getByRole('button', { name: /Log out/ }))

    await expect(args.onLogout).toHaveBeenCalled()
  },
}

export const Search: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Search games' }), 'mario')
    await expect(args.onSearchChange).toHaveBeenLastCalledWith('mario')

    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))
    await expect(args.onSearchChange).toHaveBeenLastCalledWith('')
    await expect(canvas.getByRole('textbox', { name: 'Search games' })).toHaveValue('')
  },
}

/** The settings menu switches theme and opens General Settings */
export const Settings: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }))
    await userEvent.click(canvas.getByRole('button', { name: /Switch to Light Mode/ }))
    await expect(args.onToggleTheme).toHaveBeenCalled()

    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }))
    await userEvent.click(canvas.getByRole('button', { name: /General Settings/ }))
    await expect(electronCalls).toHaveBeenCalledWith('updater.getVersion')
    // The version the main process reports, once the dialog has faded in
    await waitFor(async () => expect(await screen.findByText('v1.0.0')).toBeVisible())
  },
}

/** The main process found an update: the settings button gets a badge */
export const UpdateAvailable: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Settings' }).querySelector('.update-badge')).toBeNull()

    emitElectronEvent('updater:status', { status: 'update-available', version: '2.0.0' })

    await expect(await canvas.findByRole('button', { name: 'Settings, update available' })).toBeVisible()
  },
}

/** The window has no frame, so the bar draws its own window buttons, which ask the main process */
export const WindowControls: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Maximize' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Minimize' }))

    await expect(electronCalls).toHaveBeenCalledWith('ipcRenderer.sendMessage', 'window-maximize')
    await expect(electronCalls).toHaveBeenCalledWith('ipcRenderer.sendMessage', 'window-minimize')
  },
}

export const Light: Story = { args: { theme: 'light' }, globals: { scheme: 'light' } }
