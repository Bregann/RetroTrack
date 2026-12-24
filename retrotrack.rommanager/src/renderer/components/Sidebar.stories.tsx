import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { libraryResponse, scannedGames } from '../../../.storybook/fixtures'
import Sidebar from './Sidebar'

// Crash Bandicoot is in the library but has no ROM on disk, so the scanner doesn't know it
const onDisk = scannedGames.filter((game) => game.gameId !== 11255)

const meta = {
  component: Sidebar,
  args: { selectedView: 'home', onSelectView: fn() },
  parameters: {
    layout: 'fullscreen',
    api: { 'GET /api/Library/GetUserLibraryData': libraryResponse },
    electron: { 'scanner.getScannedGames': onDisk },
  },
  decorators: [(Story) => <div style={{ height: 700, display: 'flex' }}><Story /></div>],
} satisfies Meta<typeof Sidebar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(await canvas.findByText('RetroBen')).toBeVisible()
    await expect(canvas.getByText('Hardcore Points: 12,345')).toBeVisible()

    // Only consoles with scanned games are listed
    await waitFor(() => expect(canvas.getByRole('button', { name: 'SNES' })).toBeVisible())
    await expect(canvas.queryByRole('button', { name: 'PlayStation' })).toBeNull()

    await userEvent.click(canvas.getByRole('button', { name: 'Mega Drive' }))
    await expect(args.onSelectView).toHaveBeenCalledWith('console-1')

    await userEvent.click(canvas.getByRole('button', { name: 'Super Mario World' }))
    await expect(args.onSelectView).toHaveBeenCalledWith('game-228')
  },
}

/** A playlist opens to show its games */
export const ExpandPlaylist: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Show games in Platformers' }))

    await expect(canvas.getAllByRole('button', { name: 'Sonic the Hedgehog' })).toHaveLength(2)
    await expect(canvas.getByRole('button', { name: 'Hide games in Platformers' })).toHaveAttribute('aria-expanded', 'true')
  },
}

/** Collapsing a section hides its list */
export const CollapseSection: Story = {
  play: async ({ canvas, userEvent }) => {
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Chrono Trigger' })).toBeVisible())

    await userEvent.click(canvas.getByRole('button', { name: 'Collapse MY TRACKED GAMES' }))

    await expect(canvas.queryByRole('button', { name: 'Chrono Trigger' })).toBeNull()
    await expect(canvas.getByRole('button', { name: 'Expand MY TRACKED GAMES' })).toHaveAttribute('aria-expanded', 'false')
  },
}

/** A tracked game with no ROM on disk is greyed out and can't be opened */
export const SelectedGame: Story = {
  args: { selectedView: 'game-228' },
  parameters: { electron: { 'scanner.getScannedGames': onDisk.filter((game) => game.gameId !== 1) } },
  play: async ({ args, canvas, userEvent }) => {
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Super Mario World' })).toHaveClass('active'))

    const sonic = canvas.getByRole('button', { name: 'Sonic the Hedgehog' })
    await expect(sonic).toHaveClass('sidebar-sub-item--unscanned')
    await userEvent.click(sonic)
    await expect(args.onSelectView).not.toHaveBeenCalled()
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
