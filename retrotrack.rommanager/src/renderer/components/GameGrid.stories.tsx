import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, waitFor, within } from 'storybook/test'
import { libraryResponse, scannedGames } from '../../../.storybook/fixtures'
import { apiCalls } from '../../../.storybook/mocks/apiClient'
import { electronCalls } from '../../../.storybook/mocks/electron'
import { apiError, apiLoading } from '../../../.storybook/storyApi'
import GameGrid from './GameGrid'

// The library's main area. Games come from two places: the ROMs found on disk (the scanner, over the Electron bridge)
// and the user's RetroAchievements progress (the API). Only games with a ROM on disk are shown.
const meta = {
  component: GameGrid,
  args: { selectedView: 'home', onGameClick: fn(), onSelectView: fn() },
  parameters: {
    layout: 'fullscreen',
    api: { 'GET /api/Library/GetUserLibraryData': libraryResponse },
    electron: { 'scanner.getScannedGames': scannedGames },
  },
} satisfies Meta<typeof GameGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Home: Story = {
  play: async ({ args, canvas, userEvent }) => {
    // In progress: started but not finished, furthest along first
    const inProgress = await canvas.findByRole('heading', { name: 'IN PROGRESS' })
    const inProgressGrid = within(inProgress.closest('.section-header')!.nextElementSibling as HTMLElement)
    await waitFor(() => expect(inProgressGrid.getAllByRole('button').map((card) => card.textContent)).toEqual([
      expect.stringContaining('Super Mario World'),
      expect.stringContaining('Sonic the Hedgehog'),
    ]))

    await userEvent.click(canvas.getByRole('button', { name: 'Mega Drive 1 game' }))
    await expect(args.onSelectView).toHaveBeenCalledWith('console-1')

    await userEvent.click(canvas.getByRole('button', { name: 'Platformers 2 games' }))
    await expect(args.onSelectView).toHaveBeenCalledWith('playlist-pl-1')

    // Opening a game
    await userEvent.click(inProgressGrid.getByRole('button', { name: /Sonic the Hedgehog/ }))
    await expect(args.onGameClick).toHaveBeenCalledWith(1)
  },
}

/** Nothing scanned yet: points the user at Add Folder */
export const EmptyLibrary: Story = {
  parameters: { electron: { 'scanner.getScannedGames': [] } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'No games in your library yet' })).toBeVisible()
  },
}

/** While the library loads from the API, the scanned games show without their progress */
export const LibraryLoading: Story = {
  parameters: { api: { 'GET /api/Library/GetUserLibraryData': apiLoading } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'RECENTLY ADDED' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: /Super Mario World/ })).not.toHaveTextContent('48/96')
    await expect(canvas.queryByRole('heading', { name: 'IN PROGRESS' })).toBeNull()
  },
}

/** The API can't be reached and there's no local copy: the scanned games still show */
export const LibraryError: Story = {
  parameters: { api: { 'GET /api/Library/GetUserLibraryData': apiError(500, 'Server down') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('button', { name: /Chrono Trigger/ })).toBeVisible()
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('GET', '/api/Library/GetUserLibraryData', undefined))
    await expect(canvas.queryByRole('heading', { name: 'CONSOLES' })).toBeNull()
  },
}

/** Fresh library data is kept in the local database for the next start */
export const SavesLibraryLocally: Story = {
  play: async ({ canvas }) => {
    await canvas.findByRole('heading', { name: 'IN PROGRESS' })

    await expect(electronCalls).toHaveBeenCalledWith('db.upsertConsoles', libraryResponse.consoles)
    await expect(electronCalls).toHaveBeenCalledWith('db.setSyncMeta', 'raUsername', 'RetroBen')
  },
}

/** One console's games, switched to the list view and sorted by progress */
export const ConsoleList: Story = {
  args: { selectedView: 'console-3' },
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole('heading', { name: /SNES/ })).toHaveTextContent('(2 GAMES)')

    await userEvent.click(canvas.getByRole('button', { name: 'List view' }))
    const table = await canvas.findByRole('table')
    await userEvent.click(canvas.getByRole('button', { name: /Sort: Name/ }))
    await userEvent.click(canvas.getByRole('button', { name: 'Achievements' }))

    const rows = within(table).getAllByRole('row').slice(1)
    await expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringContaining('Super Mario World'),
      expect.stringContaining('Chrono Trigger'),
    ])
  },
}

/** Tracked games only, and right-clicking one to stop tracking it */
export const Tracked: Story = {
  args: { selectedView: 'tracked' },
  parameters: {
    api: {
      'GET /api/Library/GetUserLibraryData': libraryResponse,
      'DELETE /api/TrackedGames/DeleteTrackedGame/228': {},
    },
  },
  play: async ({ canvas, userEvent }) => {
    const mario = await canvas.findByRole('button', { name: /Super Mario World/ })
    await waitFor(() => expect(mario).toHaveTextContent('48/96 achievements'))

    await userEvent.pointer({ keys: '[MouseRight]', target: mario })
    // The menu renders in a portal on the page
    await userEvent.click(await screen.findByRole('button', { name: /Remove from Tracked Games/ }))

    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('DELETE', '/api/TrackedGames/DeleteTrackedGame/228', undefined))
    await waitFor(() => expect(screen.queryByRole('button', { name: /Remove from Tracked Games/ })).toBeNull())
  },
}

/** Searching looks through every scanned game */
export const Search: Story = {
  args: { searchQuery: 'chrono' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: /Search results for "chrono"/ })).toHaveTextContent('(1 GAMES)')
    await expect(canvas.getByRole('button', { name: /Chrono Trigger/ })).toBeVisible()
  },
}

export const NoSearchResults: Story = {
  args: { searchQuery: 'zelda' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/No games found/)).toBeVisible()
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
